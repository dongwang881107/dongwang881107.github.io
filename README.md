# 王冬科研主页

网站使用 GitHub Pages 支持的 Jekyll 生成静态页面。共用导航在 `_data/navigation.yml`，双语首页文案在 `_data/home.yml`，公开联系方式和代表成果在 `_data/profile.yml`。页面模板在 `_layouts/`，站点样式在 `style.css`，首页专用样式在 `assets/home.css`。导航条目按顺序排列，`dropdown: true` 定义菜单，对应的子条目用 `menu` 引用它的 ID。

## 本地预览

使用 Ruby 3.3 和 Bundler。在仓库目录执行：

```sh
bundle install
bundle exec jekyll serve
```

打开终端所示的本地地址。只生成静态文件时，运行 `bundle exec jekyll build`，输出到 `_site/`。

## 构建后检查

在仓库根目录使用 Node.js 22 或更高版本和 Python 3.10 或更高版本运行以下命令。

```sh
bundle exec jekyll build
python3 tools/check_site.py _site
node --test tools/test_eit_solver.mjs tools/test_conference_calendar.cjs
```

检查脚本离线核对站内路径、锚点、资源、双语互链、结构化数据、两种语言的 RSS 及站点地图。网站如构建到其他目录，把 `_site` 换为该目录。上线后仍需单独核对 GitHub Pages 的构建状态、主域名和 www 的 HTTPS 跳转，以及本次改动的实际页面。

## 搜索、阅读和开放资源

- `/search/` 随站点构建生成，快捷键为 ⌘/Ctrl + K。它读取栏目、文章题名和摘要、专题关键词、作者、论文与代码链接、团队、项目、专利、实验、会议日程和可用工具。会议论文仍由 `/conferences/#view-papers` 按需加载，可带着关键词跳转。示例链接为 `/search/?q=KIT4`、`/search/?q=ICCV&category=calendar`。
- 文章收藏和阅读记录以去掉语言前缀的路径为键，保存在当前浏览器。记录默认关闭，在 `/search/?view=history` 可开启、暂停或清空，最多保留 50 篇。文章链接和本地生成的二维码使用正式域名。二维码库及其许可证位于 `assets/vendor/`。
- `/feed.xml` 和 `/en/feed.xml` 分别展示最多 50 篇正式文献热点与知识库专题。更新日期以知识库的 `updated` 或文献的 `date` 为准。样例不进入订阅或站点地图。
- `_data/reading_paths.yml` 按学习顺序列出 EIT 专题的路径末段、延伸阅读的日期和实验参数链接。添加专题时可选配阅读路径，默认列表按更新时间倒序。同日更新按 `series_order` 降序。文献筛选词与个别日期的归类修正放在 `_data/reading_topics.yml`。来源分区只沿用原条目的 `paper.tier`。
- `/research/` 按 `project_order` 展示个人研究课题。下方的“开放资源”保留了 `#eit`、`#code`、`#lesson` 和 `#topics` 四个入口。复算文件配置在 `_data/research_resources.yml`，来自已公开的专题。运行前查阅各专题所列的数据来源、依赖和求解器版本。关联论文与代码沿用 `_data/cv.yml` 的 `paper` 和 `code`。交互课堂用固定扰动的八维对角算例演示正则化，EIT 实验使用独立的二维有限元模型。
- 对比算法从 `/group/research/eit-lab/?experiment=algorithms#experiment-settings` 进入。两组共享一份含噪模拟观测，各自选择 Tikhonov、NOSER 或 Landweber。复现时保留实验链接里的网格、激励、噪声幅度、种子以及算法参数，另可导出本次计算的 JSON。

## 更新内容

| 栏目 | 从哪里更新 | 详情地址 |
| --- | --- | --- |
| 科研首页 | `_data/home.yml`、`_data/profile.yml` | `/`、`/en/` |
| 个人简历 | `_data/cv.yml` | `/cv/`、`/en/cv/` |
| 科研成果 | `_data/cv.yml`、`_data/profile.yml` | `/publications/`、`/en/publications/` |
| 科研项目 | `research/<slug>/index.html`、`en/research/<slug>/index.html`、`_includes/projects/` | `/research/`、`/en/research/` |
| 课题组概览和团队 | `_data/group.yml` | `/group/`、`/en/group/` |
| 课题组科研进展 | `_data/group.yml`、`_data/group_publications.json` | `/group/research/`、`/en/group/research/` |
| EIT 在线实验室 | `assets/eit-lab/`、`_includes/eit-live-lab.html` | `/group/research/eit-lab/`、`/en/group/research/eit-lab/` |
| 课题组产业化进展 | `_data/group_progress.yml` | `/group/industry/`、`/en/group/industry/` |
| 课题组研究前沿 | `group/frontiers/<slug>.md`、`en/group/frontiers/<slug>.md` | `/group/frontiers/<slug>/`、`/en/group/frontiers/<slug>/` |
| 课题组动态 | `_group_updates/<slug>.md`、`_group_updates/en/<slug>.md` | `/group/updates/`、`/en/group/updates/` |
| 常用网站 | `_data/useful_links.yml` | `/links/`、`/en/links/` |
| 文献热点 | `_literature/YYYY-MM-DD.md`、`_literature/en/YYYY-MM-DD.md` | `/literature/YYYY-MM-DD/`、`/en/literature/YYYY-MM-DD/` |
| CCF 会议追踪 | `_data/conference_schedule.json`、`_data/conference_archive.json`、`_data/conference_review.yml` | `/conferences/`、`/en/conferences/` |
| 知识库 | `_knowledge_notes/<topic>/<slug>.md` | `/knowledge/<topic>/<slug>/` |

标题、摘要和栏目专用字段由栏目页和详情页一起读取。课题组条目使用 `date` 和 `kind`，会议届次使用 `status`、`next_milestone` 和 `last_verified`，知识笔记使用 `topic` 和可选 `updated`。首页自动读取最新一篇文献热点、最新更新的知识库专题与最近三条课题组动态。知识库同日更新时取系列序号最高的专题。

科研成果页复用简历的论文、项目和专利。代表作以 `_data/profile.yml` 中的 DOI 链接匹配简历中的 `paper` 字段。论文筛选可用 `/publications/?q=PET#papers`、`/publications/?selected=1&code=1#papers`，项目和专利分别链接到 `#projects` 和 `#patents`。

只将可公开的条目放进本仓库。`sample: true` 会标注预览样例并为详情页添加 `noindex`。预览样例的内容仍会生成可访问的页面。

中文版沿用现有路径，英文版位于 `/en/` 下。写英文条目时设置 `lang: en` 和以 `/en/` 开头的 `permalink`。有对应译文时，两条记录的 `alternate_url` 互指。语言设置与日间／夜间模式保存在访问者的浏览器中。

旧首页的八个履历锚点由 `_data/legacy_sections.yml` 映射到中文版简历。保留两个简历页面中的对应 ID 和历史报告路径。

## 更新科研项目

新增课题可参照 `research/mri/index.html` 和对应英文页。两页的 `project_key` 和 `project_order` 保持一致，`alternate_url` 互指。卡片自动读取标题、简介和 `project_link`（操作文字），插图由 `_includes/project-art.html` 按 `project_key` 选择。直接链接现有专题时，参照 `group/research/eit-technical-progress.md` 在原页添加项目字段，可用 `project_title` 和 `project_intro` 单独指定卡片标题和简介。

中医药色卡实验使用 `_data/tcm_calibration.csv` 中的 18 行合成实验汇总值。线性和非线性响应各配 6、8、12 个色块，比较随机、D 和 I 三种选块方式。各组统计 100 轮结果。更新时同步核对 `_includes/projects/tcm.html` 的数值解读，实测结果与合成结果分开记录。

论文插图的原文 DOI、图号、双语说明与总览选图范围在 `_data/project_figures.yml` 中维护。总览的 `views` 按原图像素指定左上角横坐标、纵坐标、宽、高。点击选图可打开整图。磁共振采样对照来自 [Wang 等人论文](https://doi.org/10.1002/mrm.28064) 表 3 的 Breast1 实验，`_data/mri_sampling.csv` 按每帧采样线数和方法保存 SER、SSIM。切换数值时保留论文图 5 的原始图像。

## 更新课题组页面

`_data/group.yml` 集中维护双语简介、人员、方向和代表成果。`_data/group_progress.yml` 维护科研进展入口和产业化时间线，新专题可放在 `group/research/` 和 `en/group/research/`。产业化活动按日期倒序排列，单张图片填 `image`，多张图片按展示顺序填入 `images` 列表，视频填 `video`，并填写相应的双语说明。同一条目可同时提供照片和可展开的视频。人员条目注明课题组角色或合作经历。需要加入组照时，在该文件添加 `photo`，字段为 `path`、`width`、`height`、双语 `alt` 和可选双语 `caption`。

历年文献的中英文页面共用 `_data/group_publications.json`，取自 Zotero「项目:课题组-刘」标签和团队成员提供的简历，并核对公开出版记录。同一文献按 DOI 或原始题名去重。原则上按正式卷期年份归档，已在线发表而卷期尚未刊出的论文按上线年份归档，公开预印本按首发年份归档。每条记录使用 `title`、`creators`、`year`、`language`，并可提供 `venue`、`locator` 和公开 `url`。`kind` 可标记 `proceedings`、`monograph`、`preprint` 或 `online`。科研项目在 `_data/group.yml` 的 `projects` 中维护，结题状态依据结题记录。

EIT 在线实验室在浏览器的计算线程内重新求解。实验界面和术语位于 `_includes/eit-live-*.html` 与 `_data/eit_live.yml`，有限元和快速反演位于 `assets/eit-lab/solver.js`。可从页面导出一次运行的参数、网格、电压和电导率结果。第一版固定的三档结果保留在 `/group/research/eit-lab/reference/`。

实验室的「复制实验链接」保存当前表单参数和所选激励。例如 `/group/research/eit-lab/?experiment=drift&mesh=6144#experiment-settings` 打开接触漂移实验的 6,144 单元网格。`mesh` 可选 384、1536、3456、6144，`currentMA` 可选 0.5、1、2、5。链接中的坐标单位为厘米，电流单位为毫安，导出 JSON 中对应的单位为米和安培。切换网格会用新网格重新生成仿真电压和反演，反演仍使用 37 个基函数。接触漂移专题两种语言的结果表均直接链接到四组算例。

在 Node.js 22 及以上版本下运行 `node --test tools/test_eit_solver.mjs`，核对接触漂移专题中的数值、恢复接触后的零差分，以及三种模型与三种激励协议。更改求解模块时同步更新 `_includes/eit-live-lab.html`、`assets/eit-lab/live.js` 和 `assets/eit-lab/worker.js` 中的资源版本，避免混用新旧模块。

常用网站按分类维护。新增条目时填写公开网址、工具名称和中英文用途简介，两个页面共用同一份数据。

研究前沿页设置 `section: group`、`group_kind: frontier`、`date`、`summary`、`lang`、`permalink` 和互指的 `alternate_url`。用可选的 `image` 添加主页缩略图。专题从科学问题切入，注明已公开的课题组工作、外部证据与后续验证设想。

动态按实际发生或公布的日期维护，设置 `title`、`summary`、`date`、`kind`、`lang`、`permalink` 和互指的 `alternate_url`。科研首页和课题组首页各展示三条，完整列表由中英文归档页生成。

## 更新文献热点

每期从「每日文献日报」任务生成的精选日报中选一篇，优先关注与医学成像、电阻抗成像或逆问题相关的 CCF A 类会议论文和中科院一区期刊论文。开头用具体场景提出一个研究问题，简述作者的做法和有条件的主要发现。正文分为研究问题、核心创新点、方法、实验、结论与局限、未来方向。方法先讲清输入、主要步骤与输出，再解释与创新有关的公式或参数。

撰写前查阅可获取的论文全文 PDF 和相关补充材料，注明用的是哪一版。理论论文要展开至少一处决定结论的推导，说明假设、关键一步及成立范围。实验论文要解释基线、选参方式和关键对照。断言尽量链接到原文对应公式、图表或 PDF 页。

用每组实验要回答的问题组织结果。交代数据与设置、对照方法、关键结果和证据范围。把关键图放在对应分析旁，指出该比较哪些行列、曲线、指标或参考值，并就地说明结果的适用条件或观察到的失败情形。根据图表重算统计量时，写清数值来源、舍入精度和样本口径。将作者的结论与解读中提出的后续检验分开。

行内公式使用 `literature-math` 类，独立公式使用 `literature-equation` 容器。分式、上下标组合等用原生 MathML 表达。公式优先采用浏览器可访问的本地 Cambria Math，缺少该字体时使用数学字体回退。

实验图放在 `assets/images/literature/YYYY-MM-DD/`。可公开复用的原图截图注明作者、图号、来源、许可和裁切情况。按真实数据重绘的图注明使用的数据范围和原始图表。每张图提供替代文字和图注，可使用 `literature-figure` 类统一排版。

中英文条目使用同一天的文件名和发布日期。设置 `title`、`summary`、`date`、`lang`、`permalink` 及互指的 `alternate_url`。`paper` 下写入原论文 `title`、发表 `venue` 和原文 `url`，可附 `doi` 与经核实的 `tier`。`topics` 可记录相关研究方向。列表按日期倒序排列，早期试刊可从原地址访问。

## 更新知识库

### 永久笔记与双链

`/knowledge/` 和 `/en/knowledge/` 默认展示卡片，`?view=articles` 保留专题与项目资料，`?path=validation` 等旧导读链接仍可用。

- 每张卡只陈述一个可独立引用的论点。用自己的话写清证据、适用边界、写作思路。引用论文时给出表、图或章节定位，说明哪些数字来自论文，哪些是本站复算。只提出验证方案时设置 `stage: proposal`，模拟可标为 `stage: simulation`。
- 在 `_data/cards/*.yml` 中按 `ventilation.yml` 的双语格式新增。卡片的 `id` 用小写英文和连字符，标题变更时保留 ID，使 `/knowledge/#note-ventilation` 等链接和书签继续有效。修改正文时更新带引号的 `date`。分类和建议章节分别使用 `_data/knowledge_topics.yml`、`_data/writing_sections.yml` 中的键。
- `source` 指向站内专题或项目页，使用省略 `/en` 的路径和中英文通用锚点。将原论文放在 `refs`。在 `links` 中只填写主动引用的目标 ID 和中英文关联理由。建站时从这些记录生成反向链接，专题和项目页也会列出以它们为来源的卡片。
- 运行 `ruby tools/check_knowledge_cards.rb` 检查字段、关联目标和孤立卡片。构建后按上文运行站点检查以验证双语链接和锚点。
- 清单顺序和批注保存在当前站点、当前浏览器的本地存储中，切换语言共用。移出清单会保留卡片批注，清空输入框可删除该条批注。个人提纲按清单顺序导出。Obsidian 压缩包只包含当前语言的公开笔记，解压后每张卡是一个 Markdown 文件。文件名沿用稳定 ID，正文使用带标题的双链。Obsidian 自动计算反链。

### 专题与项目资料

在 `_data/knowledge_topics.yml` 维护研究方向、双语名称和已有项目的资料链接。按 `_knowledge_notes/<id>/<slug>.md` 和 `_knowledge_notes/en/<id>/<slug>.md` 成对发布，网址分别为 `/knowledge/<id>/<slug>/` 和 `/en/knowledge/<id>/<slug>/`。目录按网址中的方向 ID 归类，仅统计正式文章。项目资料另列，暂时没有文章的方向可先提供资料。按更新时间倒序，同日按 `series_order` 倒序。EIT 导读顺序由 `_data/reading_paths.yml` 单独维护。

每篇先定位对应项目当前维护的知识库，从已有专题、来源笔记和实验证据中选一个研究问题。先读索引和相关条目，再回查支持主要结论的原始材料。将分散证据综合成能独立阅读的文章，写清各项证据的对象、条件和结论范围。文献结论、已有实验观察和待验证的研究设想分别注明。新增项目知识库沿用同一流程。

科学问题专题按研究短文组织，包含摘要、问题与难点、研究现状、数学模型或关键推导、实验图表、跨文献核对、可能的突破与验证设计、结论和参考文献。对照研究时核查数据来源、实验条件和指标定义，并交代数据重用。重算或绘图应给出输入出处、原始定位和必要的复算材料。

网站正文链接可公开访问的论文、数据和代码，内部路径、原始笔记和未公开结果留在来源项目。中英文稿件使用同一主题路径和互指的 `alternate_url`，用 `updated` 记录最近一次内容复核或实质更新。

## 刷新 CCF 会议日程

中英文 CCF 页共用五个栏目：研究分析、统一论文库、未来会议、历年论文集和会议画像。可通过与原工作台一致的锚点（如 `/conferences/#view-papers`）直接进入一栏。

网站的会议日程从会议追踪项目的 `配置/watchlist.json` 导出。源项目更新后，在网站仓库执行以下命令，并重新运行 Jekyll 构建或预览。

```sh
python3 tools/export_conference_schedule.py "/path/to/meeting-tracker/配置/watchlist.json"
```

生成的 `_data/conference_schedule.json` 由中英文会议页和搜索页共用。网站在 `tools/conference_schedule_checks.json` 单独记录从官网核对的变动。仅当来源快照日期与 `snapshot` 一致，且展示起始日不早于核对日时，导出器才在内存中应用这些更新。新快照应重新核对差异，保留原始来源。

默认从适用的最近核对日开始展示未来 180 天。可用 `--as-of YYYY-MM-DD` 和 `--days N` 指定窗口。精确时刻换算为北京时间并保留原始时区，只有日期的节点按全天事项导出。浏览器自动隐藏过期节点。日历可导出单项或全部有效节点，暂定事项单列。下载的 ICS 是当次快照，官网改期后需重新核对。定期复核主办方公告，更新数据后重建站点，避免展示窗口到期。

## 刷新 CCF 往期回顾

在网站仓库运行下列命令，传入会议追踪项目的根目录。

```sh
python3 tools/export_conference_archive.py "/path/to/meeting-tracker"
```

脚本从会议注册表及各届的核验报告生成 `_data/conference_archive.json`。导出字段包含届次、题录和摘要计数及公开来源。默认使用追踪名单的核对日期作为截止日。当年会议在会期结束后进入档案，日期未确认的当年会议待补日期后再收录。

双语研究趋势摘要单独维护在 `_data/conference_review.yml`。更新时同步核对中文与英文中的统计时间、会议范围、分母和代表论文链接。

### 同步逐篇论文

刷新往期回顾后，运行下列命令从相同的核验版本同步题名、作者、论文来源和已知的撤稿或非研究类型标记。每届各有一份 JSON。网站按需读取题录并将研究主题、任务及方法标签对应到同一批论文。源库刷新后依次执行：

```sh
python3 -B tools/export_conference_papers.py "/path/to/meeting-tracker"
python3 -B tools/export_conference_topics.py "/path/to/meeting-tracker"
python3 -B tools/export_conference_research_stats.py "/path/to/meeting-tracker"
```

各研究主题的篇数以研究索引标记为可分析的记录为分母。源库摘要总数同时包含历史撤稿记录。会议画像的中文来源及英文译文集中在 `_data/conference_profiles.json`，中英文 CSV 随页面生成。阅读进度、笔记和自定义标签保存在访问者自己的浏览器内，可在论文库中备份。

GitHub Pages 构建使用 `assets/conference-papers/` 下的题录。需要在本机阅读与检索已收录的摘要时，将摘要版本导出到仓库外的预览目录。

```sh
python3 -B tools/export_conference_papers.py "/path/to/meeting-tracker" \
  --include-abstracts --output-dir /tmp/research-site-preview/conference-papers-preview
```

在仓库外另存 `/tmp/research-site-preview.yml`，为本地构建指定摘要数据路径。

```yaml
conference_papers_path: /conference-papers-preview/
conference_papers_has_abstracts: true
keep_files:
  - .git
  - .svn
  - conference-papers-preview
```

```sh
bundle exec jekyll serve --config _config.yml,/tmp/research-site-preview.yml \
  --destination /tmp/research-site-preview
```
