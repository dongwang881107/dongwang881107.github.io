"""Project the tracking workbench's classifications onto the public proceedings shards."""
import argparse
import base64
import json
import re
from collections import defaultdict
from pathlib import Path

from export_conference_papers import DEFAULT_ARCHIVE, DEFAULT_OUTPUT, SITE_ROOT, display_title, load_json

AXES = {
    'domain': 'Domain', 'modality': 'Imaging modality', 'task': 'Task', 'method': 'Method',
    'constraint': 'Constraint', 'contribution': 'Resource type',
}
TAGS = {
    'medical': 'Medicine and health', 'tcm': 'Traditional Chinese medicine', 'seismic': 'Geophysical inversion',
    'assimilation': 'Data assimilation', 'grain': 'Grain storage', 'eit': 'Electrical impedance tomography',
    'mri': 'MRI', 'ct': 'CT / X-ray', 'pet': 'PET / SPECT', 'ultrasound': 'Ultrasound',
    'pathology': 'Pathology and whole slides', 'microscopy': 'Microscopy', 'oct': 'Fundus imaging and OCT',
    'photoacoustic': 'Photoacoustics and fluorescence', 'bioelectric': 'Bioelectric signals (EEG / ECG)',
    'endoscopy': 'Endoscopy and intraoperative imaging', 'reconstruction': 'Image and signal reconstruction',
    'inverse': 'Inverse problems and parameter estimation', 'completion': 'Measurement and data completion',
    'restoration': 'Denoising, restoration and super-resolution', 'segmentation': 'Segmentation',
    'registration': 'Registration', 'fusion': 'Fusion and cross-modal analysis',
    'classification': 'Recognition, classification and diagnosis', 'generation': 'Generation and synthesis',
    'physical': 'Physics- and model-based methods', 'unrolling': 'Unrolling and equilibrium models',
    'pnp': 'Plug-and-Play / RED', 'diffusion': 'Diffusion and generative priors', 'operator': 'Neural operators',
    'variational': 'Variational methods, sparsity and optimisation', 'selfsupervised': 'Self- and unsupervised learning',
    'semisupervised': 'Semi- and weakly supervised learning', 'foundation': 'Foundation models',
    'transformer': 'Transformers and attention', 'multimodal': 'Multimodal learning',
    'uncertainty': 'Uncertainty and calibration', 'domainadapt': 'Transfer and domain adaptation',
    'federated': 'Federated and private learning', 'causal': 'Causality and interpretability',
    'missing': 'Missing or incomplete observations', 'sparse': 'Sparse or limited sampling',
    'noise': 'Noise and low dose', 'shift': 'Domain and device shifts', 'scarce': 'Few labels and small samples',
    'theory': 'Convergence, stability and identifiability', 'efficient': 'Efficiency and resource limits',
    'benchmark': 'Datasets, benchmarks and surveys',
}
THEMES = {
    'eit_observation': 'EIT and electrical imaging', 'physical_inverse': 'Physics-constrained inverse problems',
    'incomplete_inverse': 'Completion and reconstruction from incomplete data',
    'uncertain_inverse': 'Reconstruction uncertainty and error', 'diffusion_inverse': 'Diffusion priors for data-consistent reconstruction',
    'selfsup_imaging': 'Medical reconstruction with limited supervision', 'robust_medical': 'Generalisation across medical domains',
    'medical_multimodal': 'Multimodal and foundation models in medicine', 'tcm_cross': 'Mathematics and AI in Chinese medicine',
    'seismic_inverse': 'Geophysical inversion', 'assimilation_theme': 'Data assimilation and prediction',
    'grain_theme': 'Smart grain storage',
}


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')


def export(tracker):
    delivery = tracker / '03_交付物'
    runs = set(re.findall(r'research_\d+T\d+Z', (delivery / 'watchlist.html').read_text(encoding='utf-8')))
    if len(runs) != 1:
        raise ValueError('The published workbench must identify one research run')
    run = delivery / runs.pop()
    summary = load_json(run / 'summary.json')
    taxonomy = summary['taxonomy']
    labels = {
        'axes': [dict(id=k, **{'zh-CN': v, 'en': AXES[k]}) for k, v in taxonomy['axes'].items()],
        'tags': [dict(id=t['id'], axis=t['axis'], **{'zh-CN': t['label'], 'en': TAGS[t['id']]})
                 for t in taxonomy['labels']],
        'themes': [dict(id=t['id'], **{'zh-CN': t['label'], 'en': THEMES[t['id']]}) for t in taxonomy['themes']],
    }
    editions = {item['id']: item for item in load_json(DEFAULT_ARCHIVE)['editions']}
    # Verify every ordinal against its public title and byline before attaching classification bits.
    by_id = {}
    for entry in load_json(run / 'inputs.json'):
        key = entry['instance']
        if key not in editions:
            continue
        public = load_json(DEFAULT_OUTPUT / f'{key}.json')['papers']
        source_path = (tracker / entry['papers_path']).resolve()
        source_path.relative_to(delivery.resolve())
        with source_path.open(encoding='utf-8') as handle:
            for i, (line, paper) in enumerate(zip(handle, public, strict=True)):
                record = json.loads(line)
                authors = ', '.join(name.strip() for name in record['authors'] if name.strip())
                if [display_title(record['title']), authors] != paper[:2]:
                    raise ValueError(f'Metadata mismatch in {key} at row {i+1}')
                by_id[key, record['record_id']] = i
    facets = defaultdict(dict)
    with (run / 'classifications.jsonl').open(encoding='utf-8') as handle:
        for line in handle:
            row = json.loads(line)
            key = row['source_instance']
            if key not in editions:
                continue
            i = by_id.pop((key, row['source_record_id']))
            flags = list(row['tags']) + list(row['themes']) + [row['level']]
            if row['medical']:
                flags.append('scope_medical')
            if row['excluded']:
                flags.append('excluded')
            for flag in flags:
                if flag not in facets[key]:
                    facets[key][flag] = bytearray((editions[key]['records'] + 7) // 8)
                facets[key][flag][i // 8] |= 1 << (i % 8)
    if by_id or set(facets) != set(editions) or sum(e['records'] for e in editions.values()) != summary['source_records']:
        raise ValueError('Research records and website archive did not fully align')
    payload = {key: {flag: base64.b64encode(bits).decode('ascii') for flag, bits in flags.items()}
               for key, flags in facets.items()}
    write_json(SITE_ROOT / '_data/conference_taxonomy.json', labels)
    write_json(SITE_ROOT / 'assets/conference-paper-facets.json', payload)
    print(f"{len(payload)} editions, {summary['source_records']:,} records, {len(labels['tags'])} tags")


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('tracker', type=Path)
    export(parser.parse_args().tracker.resolve())
