# Zirui Fang’s academic homepage

Open `index.html` to view the site. Both pages include their content, photos and fonts locally. The same files can be served at a domain root or a GitHub Pages project path.

The profile, latest news and education are in `index.html`. Edit the dated entries in the `latest-news` section to update the news. Both the homepage and the year index list every published article in `data/publications.json`, newest year first. Each article’s `thumbnail` opens the full-size image specified in `figure`. The figures are stored in `assets/figures/`. Journal impact factors, JCR quartiles by subject and the LetPub edition are in `data/journal-metrics.json`, keyed by journal name. The awards are in `data/honors.json`. Run `node build.mjs` after editing the data to update both HTML pages. The build uses Node.js standard modules.

## Credits

The two-column layout, publication cards, data model and typography are adapted from [AcaNova-X](https://github.com/yihangtao/AcaNova-X/tree/39b55448911d859d2a2ae4776c9fae567a47cdda).

The profile, Latest News, Education, Honors & Awards and Contact layouts follow [Haojun Chen’s homepage](https://haojunchen663.github.io/).

The publication cards reproduce the following overview figures from the respective papers.

| Paper | Figure |
| --- | --- |
| [BOD-YOLO](https://doi.org/10.1016/j.compag.2026.112309) | Figure 6, detector architecture |
| [MED](https://doi.org/10.1109/LSP.2026.3727946) | Figure 1, detector framework |
| [A²IMDet](https://doi.org/10.1109/TCSVT.2026.3727899) | Figure 2, overall architecture |
| [DRFW-TQC](https://doi.org/10.3390/agriengineering7070208) | Figure 3, reinforcement learning framework |
| [UWNet](https://doi.org/10.1038/s44172-025-00367-9) | Figure 1, research pipeline |
| [EC-PDH](https://doi.org/10.3390/genes15060676) | Figure 1, model workflow |

The GitHub and ResearchGate marks come from [Simple Icons 12.4.0](https://github.com/simple-icons/simple-icons/tree/12.4.0). The other service and university marks come from [Google Scholar](https://scholar.google.com/favicon.ico), [IEEE](https://brand-experience.ieee.org/favicon.ico), the [DOI Foundation](https://www.doi.org/images/favicons/favicon-32x32.png), [LetPub](https://www.letpub.com.cn/images/favicon.ico), [Northeastern University](https://www.neu.edu.cn/favicon.ico) and [Anhui Agricultural University](https://www.ahau.edu.cn/favicon.ico).

The sidebar, education entries and contact card use recolored icons from [Font Awesome Free 6.4.0 by Fonticons, Inc.](https://github.com/FortAwesome/Font-Awesome/tree/6.4.0/svgs/solid), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The internship entry uses the [official Kinetix AI wordmark](https://assets.kinetixai.cn/kinetixai/logo-1.svg).

Inter, Crimson Text and Kalam are bundled with their Open Font Licenses in `assets/fonts`.
