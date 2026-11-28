#!/usr/bin/env python3
"""Reproduce the noiseless 2-D complete-electrode-model web demonstration.

Requires NumPy and SciPy. Run: python generate.py --output contact-impedance.json
All lengths are in metres, conductivities in S/m, applied currents in A,
specific contact impedances in Ω·m², and internal voltages in V.
The mesh describes the cross-section of a uniform-depth cylindrical model.
"""

from argparse import ArgumentParser
import json
from pathlib import Path

import numpy as np
from scipy.optimize import lsq_linear
from scipy.sparse import bmat, coo_matrix, csc_matrix
from scipy.sparse.linalg import splu
from scipy.spatial import Delaunay


RADIUS_M = 0.10
DEPTH_M = 0.05
ELECTRODE_COUNT = 16
SEGMENTS_PER_SPACING = 8
ELECTRODE_SEGMENTS = 4
CURRENT_A = 0.001
RADIAL_LAYERS = 18
BACKGROUND_SM = 0.25
INCLUSION_SM = 0.55
INCLUSION_CENTER_M = [0.035, 0.022]
INCLUSION_RADIUS_M = 0.022
ASSUMED_CONTACT_OHM_M2 = 0.005
CASES = (("matched", ASSUMED_CONTACT_OHM_M2), ("lower", 0.002), ("higher", 0.020))
BASIS_WIDTH_M = 0.020
REGULARIZATION_RATIO = 0.04
MIN_SM = 0.05
MAX_SM = 1.00


def polar(radius, angles):
    return radius * np.column_stack((np.cos(angles), np.sin(angles)))


def make_mesh(layers):
    """Construct the polygonal disk, identifying complete active boundary edges."""
    boundary_count = ELECTRODE_COUNT * SEGMENTS_PER_SPACING
    rings = [np.zeros((1, 2))]
    for ring in range(1, layers + 1):
        radius = RADIUS_M * ring / layers
        count = boundary_count if ring == layers else max(8, round(boundary_count * ring / layers))
        shift = 0.0 if ring == layers else (ring % 2) * 0.5
        rings.append(polar(radius, 2 * np.pi * (np.arange(count) + shift) / count))

    points = np.concatenate(rings)
    raw = Delaunay(points).simplices
    triangles = np.unique(np.sort(raw, axis=1), axis=0)
    final_ring = len(points) - boundary_count
    electrode_edges = []
    for electrode in range(ELECTRODE_COUNT):
        start = electrode * SEGMENTS_PER_SPACING - ELECTRODE_SEGMENTS // 2
        for index in range(start, start + ELECTRODE_SEGMENTS):
            electrode_edges.append(
                (final_ring + index % boundary_count, final_ring + (index + 1) % boundary_count, electrode)
            )
    return points, triangles, electrode_edges


class CompleteElectrodeModel:
    """P1 finite elements with analytic edge integration and zero-mean U gauge."""

    def __init__(self, layers):
        self.points, self.triangles, self.electrode_edges = make_mesh(layers)
        self.centers = self.points[self.triangles].mean(axis=1)
        coordinates = self.points[self.triangles]
        system = np.concatenate((np.ones((*coordinates.shape[:2], 1)), coordinates), axis=2)
        self.areas = np.abs(np.linalg.det(system)) / 2
        self.gradients = np.linalg.inv(system)[:, 1:, :].transpose(0, 2, 1)
        assert np.min(self.areas) > 0 and np.allclose(self.gradients.sum(axis=1), 0)
        self.element_matrix = DEPTH_M * self.areas[:, None, None] * np.einsum(
            "tid,tjd->tij", self.gradients, self.gradients
        )
        self.rows = np.repeat(self.triangles, 3, axis=1).ravel()
        self.cols = np.tile(self.triangles, (1, 3)).ravel()
        self.node_count = len(self.points)
        self.size = self.node_count + ELECTRODE_COUNT

        interface_matrix = np.array([
            [1 / 3, 1 / 6, -1 / 2],
            [1 / 6, 1 / 3, -1 / 2],
            [-1 / 2, -1 / 2, 1],
        ])
        row, col, values = [], [], []
        for first, second, electrode in self.electrode_edges:
            indices = [first, second, self.node_count + electrode]
            row.extend(np.repeat(indices, 3))
            col.extend(np.tile(indices, 3))
            length = np.linalg.norm(self.points[first] - self.points[second])
            values.extend((DEPTH_M * length * interface_matrix).ravel())
        self.contact_matrix = csc_matrix((values, (row, col)), shape=(self.size, self.size))
        gauge = np.r_[np.zeros(self.node_count), np.ones(ELECTRODE_COUNT)]
        self.gauge = csc_matrix(gauge[:, None])
        assert np.max(np.abs(self.contact_matrix @ np.ones(self.size))) < 1e-12

        adjacent = np.eye(ELECTRODE_COUNT) - np.roll(np.eye(ELECTRODE_COUNT), 1, axis=0)
        self.currents = np.zeros((self.size + 1, ELECTRODE_COUNT))
        self.currents[self.node_count:self.size] = CURRENT_A * adjacent
        drives, readout = [], []
        for drive in range(ELECTRODE_COUNT):
            injected = {drive, (drive + 1) % ELECTRODE_COUNT}
            for pair in range(ELECTRODE_COUNT):
                measured = {pair, (pair + 1) % ELECTRODE_COUNT}
                if not injected & measured:
                    drives.append(drive)
                    readout.append(pair)
        self.drives = np.array(drives)
        self.readout = np.array(readout)
        assert len(self.drives) == 208
        self.max_solve_residual = 0.0
        self.max_reciprocity_error = 0.0

    def solve(self, conductivity, contact_z):
        assert len(conductivity) == len(self.triangles)
        assert np.min(conductivity) > 0 and contact_z > 0
        bulk = coo_matrix(
            ((conductivity[:, None, None] * self.element_matrix).ravel(), (self.rows, self.cols)),
            shape=(self.size, self.size),
        ).tocsc()
        system = bmat(
            [[bulk + self.contact_matrix / contact_z, self.gauge], [self.gauge.T, None]],
            format="csc",
        )
        solution = splu(system).solve(self.currents)
        residual = np.linalg.norm(system @ solution - self.currents) / np.linalg.norm(self.currents)
        self.max_solve_residual = max(self.max_solve_residual, float(residual))
        assert residual < 1e-9
        assert np.max(np.abs(solution[self.node_count:self.size].sum(axis=0))) < 1e-10
        electrode_u = solution[self.node_count:self.size]
        all_differences = electrode_u - np.roll(electrode_u, -1, axis=0)
        reciprocity = np.linalg.norm(all_differences - all_differences.T) / np.linalg.norm(all_differences)
        self.max_reciprocity_error = max(self.max_reciprocity_error, float(reciprocity))
        assert reciprocity < 1e-9
        voltages = all_differences[self.readout, self.drives]
        return voltages, solution[:self.node_count]

    def piecewise_truth(self):
        inside = np.linalg.norm(self.centers - INCLUSION_CENTER_M, axis=1) <= INCLUSION_RADIUS_M
        return np.where(inside, INCLUSION_SM, BACKGROUND_SM)

    def jacobian(self, uh, basis):
        """Sensitivity for each spatial basis function via the CEM adjoint identity."""
        gradient = np.einsum("tip,tik->tpk", self.gradients, uh[self.triangles])
        products = np.einsum("tpk,tpk->kt", gradient[:, :, self.drives], gradient[:, :, self.readout])
        per_element = -DEPTH_M / CURRENT_A * self.areas * products
        return per_element @ basis


def basis_at(positions):
    axes = np.linspace(-0.08, 0.08, 9)
    centers = np.array([(x, y) for x in axes for y in axes if np.hypot(x, y) < 0.083])
    distance_squared = np.sum((positions[:, None, :] - centers[None, :, :]) ** 2, axis=2)
    weights = np.exp(-distance_squared / (2 * BASIS_WIDTH_M**2))
    return weights / weights.sum(axis=1, keepdims=True), centers


def rounded(values, digits):
    return np.round(values, digits).tolist()


def relative_percent(delta, denominator):
    return float(100 * np.linalg.norm(delta) / np.linalg.norm(denominator))


def run():
    model = CompleteElectrodeModel(RADIAL_LAYERS)
    truth = model.piecewise_truth()
    basis, basis_centers = basis_at(model.centers)
    homogeneous = np.full(len(truth), BACKGROUND_SM)
    baseline, homogeneous_u = model.solve(homogeneous, ASSUMED_CONTACT_OHM_M2)
    jacobian = model.jacobian(homogeneous_u, basis)
    largest_singular_value = np.linalg.svd(jacobian, compute_uv=False)[0]
    ridge = REGULARIZATION_RATIO * largest_singular_value
    inverse_matrix = np.vstack([jacobian, ridge * np.eye(basis.shape[1])])

    # Test the adjoint Jacobian on a nonconstant smooth perturbation.
    direction = np.cos(1.3 * np.arange(basis.shape[1]))
    epsilon = 1e-5
    plus, _ = model.solve(homogeneous + epsilon * (basis @ direction), ASSUMED_CONTACT_OHM_M2)
    minus, _ = model.solve(homogeneous - epsilon * (basis @ direction), ASSUMED_CONTACT_OHM_M2)
    derivative = (plus - minus) / (2 * epsilon)
    derivative_error = relative_percent(jacobian @ direction - derivative, derivative)
    assert derivative_error < 1e-4

    # A known constant conductivity shift must be recovered to first order by the Jacobian.
    constant_delta = 1e-4
    constant_check, _ = model.solve(homogeneous + constant_delta, ASSUMED_CONTACT_OHM_M2)
    constant_error = relative_percent(
        constant_check - baseline - constant_delta * jacobian.sum(axis=1),
        constant_check - baseline,
    )
    assert constant_error < 0.2

    reference, _ = model.solve(truth, ASSUMED_CONTACT_OHM_M2)
    profile = model.drives == 0
    profile_pairs = model.readout[profile]
    pairs = [[int(i + 1), int((i + 1) % ELECTRODE_COUNT + 1)] for i in profile_pairs]
    cases = []
    area_weights = np.sqrt(model.areas)
    for case_id, contact in CASES:
        data, _ = model.solve(truth, contact)
        rhs = np.r_[data - baseline, np.zeros(basis.shape[1])]
        solution = lsq_linear(
            inverse_matrix, rhs, bounds=(MIN_SM - BACKGROUND_SM, MAX_SM - BACKGROUND_SM), tol=1e-14
        )
        if not solution.success:
            raise RuntimeError(solution.message)
        reconstruction = BACKGROUND_SM + basis @ solution.x
        assert np.min(reconstruction) >= MIN_SM - 1e-12 and np.max(reconstruction) <= MAX_SM + 1e-12
        fitted, _ = model.solve(reconstruction, ASSUMED_CONTACT_OHM_M2)
        cases.append({
            "id": case_id,
            "contactOhmM2": contact,
            "voltageMv": rounded(1000 * data[profile], 7),
            "allVoltageMv": rounded(1000 * data, 7),
            "allFittedVoltageMv": rounded(1000 * fitted, 7),
            "reconstruction": rounded(reconstruction, 7),
            "basisCoefficientsSm": rounded(solution.x, 9),
            "relativeErrorPercent": round(relative_percent(area_weights * (reconstruction - truth), area_weights * truth), 5),
            "modelResidualPercent": round(relative_percent(fitted - data, data), 5),
            "voltageChangePercent": round(relative_percent(data - reference, reference), 5),
        })

    assert cases[0]["voltageChangePercent"] == 0
    assert all(case["voltageChangePercent"] > 0 for case in cases[1:])
    assert all(np.isfinite(case["reconstruction"]).all() for case in cases)

    # Homogeneous-model voltage discretization check on a denser disk mesh.
    fine = CompleteElectrodeModel(2 * RADIAL_LAYERS)
    fine_v, _ = fine.solve(np.full(len(fine.triangles), BACKGROUND_SM), ASSUMED_CONTACT_OHM_M2)
    mesh_difference = relative_percent(baseline - fine_v, fine_v)
    assert mesh_difference < 2

    electrode_angles = 2 * np.pi * np.arange(ELECTRODE_COUNT) / ELECTRODE_COUNT
    electrode_centers = rounded(polar(RADIUS_M, electrode_angles), 10)
    return {
        "mesh": {
            "points": rounded(model.points, 10),
            "triangles": model.triangles.tolist(),
            "electrodeEdges": [[a, b, electrode + 1] for a, b, electrode in model.electrode_edges],
            "electrodes": [
                {"number": number, "center": point}
                for number, point in enumerate(electrode_centers, start=1)
            ],
        },
        "phantom": rounded(truth, 7),
        "assumedContactOhmM2": ASSUMED_CONTACT_OHM_M2,
        "measurement": {
            "drive": [1, 2],
            "pairs": pairs,
            "referenceMv": rounded(1000 * reference[profile], 7),
        },
        "cases": cases,
        "parameters": {
            "radiusM": RADIUS_M,
            "depthM": DEPTH_M,
            "currentA": CURRENT_A,
            "electrodeCount": ELECTRODE_COUNT,
            "electrodeAngularWidthDeg": 360 * ELECTRODE_SEGMENTS / (ELECTRODE_COUNT * SEGMENTS_PER_SPACING),
            "radialLayers": RADIAL_LAYERS,
            "backgroundSm": BACKGROUND_SM,
            "inclusionSm": INCLUSION_SM,
            "inclusionCenterM": INCLUSION_CENTER_M,
            "inclusionRadiusM": INCLUSION_RADIUS_M,
            "noise": "none",
            "meshIndexing": "zero-based node indices, one-based electrode numbers",
            "basisCentersM": rounded(basis_centers, 8),
            "basisWidthM": BASIS_WIDTH_M,
            "regularizationFraction": REGULARIZATION_RATIO,
            "regularizationWeight": float(ridge),
            "conductivityBoundsSm": [MIN_SM, MAX_SM],
            "conductivityDisplayRangeSm": [
                min(BACKGROUND_SM, np.floor(100 * min(min(c["reconstruction"]) for c in cases)) / 100),
                max(INCLUSION_SM, np.ceil(100 * max(max(c["reconstruction"]) for c in cases)) / 100),
            ],
            "allChannelOrder": "16 adjacent drives, 13 adjacent readouts per drive, both increasing electrode order with wraparound; exclude readout pairs intersecting the active drive pair",
        },
        "verification": {
            "maxRelativeLinearSolveResidual": model.max_solve_residual,
            "maxRelativeReciprocityError": model.max_reciprocity_error,
            "jacobianFiniteDifferenceErrorPercent": derivative_error,
            "homogeneousConstantPerturbationErrorPercent": constant_error,
            "referenceMeshDifferencePercent": mesh_difference,
        },
    }


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path("contact-impedance.json"))
    args = parser.parse_args()
    result = run()
    args.output.write_text(json.dumps(result, separators=(",", ":"), allow_nan=False) + "\n")
    print(f"{len(result['mesh']['points'])} nodes, {len(result['mesh']['triangles'])} triangles")
    for case in result["cases"]:
        print(
            case["id"],
            "z =", case["contactOhmM2"],
            "field error % =", case["relativeErrorPercent"],
            "voltage fit % =", case["modelResidualPercent"],
            "voltage shift % =", case["voltageChangePercent"],
        )
    print(json.dumps(result["verification"], indent=2))
