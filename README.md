# ClusterChirp

ClusterChirp is an integrated, scalable web platform for interactive
exploration of high-dimensional omics data with natural-language control.

The platform combines GPU-accelerated heatmap rendering, parallelized
hierarchical clustering, metadata-aware analytical operations, correlation
networks, functional enrichment, and an optional AI assistant within a
continuous exploratory workflow.

**Public web server:** [https://clusterchirp.mssm.edu](https://clusterchirp.mssm.edu)

## Repositories and Releases

- [Frontend repository](https://github.com/GumusLab/HeatmapFrontend)
- [Backend repository](https://github.com/GumusLab/HeatmapBackend)
- [Frontend v2.3.0 release](https://github.com/GumusLab/HeatmapFrontend/releases/tag/v2.3.0)
- [Backend v2.3.0 release](https://github.com/GumusLab/HeatmapBackend/releases/tag/v2.3.0)

## Quick Start with Docker Compose

ClusterChirp can be run locally using version-matched frontend and backend
Docker containers. No local Python or Node.js installation is required.

### Prerequisites

- Docker with Docker Compose v2.
- Authorized access to the ClusterChirp GitHub Container Registry packages.
- An optional OpenAI API key for natural-language AI assistance.

### Installation

Clone this repository:

```bash
git clone https://github.com/GumusLab/HeatmapFrontend.git
cd HeatmapFrontend
```

The container packages are currently private. Authenticate with GitHub
Container Registry using an authorized account and a token with
package-read access:

```bash
docker login ghcr.io
```

Create the local configuration file:

```bash
cp .env.example .env
```

Download and launch both containers:

```bash
docker compose pull
docker compose up -d
```

Open [http://localhost:8080](http://localhost:8080) in your browser.

The Compose configuration uses matching frontend and backend v2.3.0 images.

### Enable AI Assistant (Optional)

To enable natural-language analytical operations, add your OpenAI API key
to the local .env file:

```dotenv
OPENAI_API_KEY=your-api-key
```

Apply the configuration:

```bash
docker compose up -d
```

API keys are supplied to the backend at runtime and must not be committed
to GitHub.

The graphical interface and core analytical features remain available
without an OpenAI API key.

API keys can be obtained from [OpenAI](https://platform.openai.com/api-keys).
The optional AI interface uses an external service to interpret natural-language
commands. Do not include sensitive or identifiable information in AI requests
unless permitted by applicable institutional data-use requirements.

### Configuration

| Variable | Default | Description |
|---|---|---|
| CLUSTERCHIRP_PORT | 8080 | Local application port |
| CLUSTERCHIRP_STRUCTURED_IMPORT | 1 | Enable structured data import |
| OPENAI_API_KEY | Empty | Optional AI assistant credentials |

### Container Management

Check container status:

```bash
docker compose ps
```

View application logs:

```bash
docker compose logs
```

Stop the containers:

```bash
docker compose stop
```

Remove the containers and their network:

```bash
docker compose down
```

The default Compose configuration is intended for local exploration.
Persistent external storage is not configured, so export important
results and workflows before removing containers.

## Features

- **Scalable interactive heatmaps:** GPU-accelerated visualization
  and interactive exploration of large omics matrices.
- **Structured data import:** Numerical matrix detection, identifier
  preservation, dual-axis metadata extraction, and missing-value diagnostics.
- **Hierarchical clustering:** Configurable distance metrics and linkage
  methods, with multiresolution dendrogram exploration.
- **Metadata-aware analysis:** Feature and sample filtering, compound
  conditions, search, sorting, and orientation-aware operations.
- **AI assistant:** Optional natural-language control of supported analytical
  and visualization operations through structured, validated commands.
- **Correlation networks:** Interactive 2D and 3D network visualization.
- **Functional enrichment:** Biological contextualization using established
  pathway and gene-set libraries.
- **Workflow history:** Undo, redo, workflow export, import, and replay.
- **Example datasets:** Representative datasets for exploring the platform.

## Data Preparation

The structured import workflow supports CSV, TSV, TXT, and XLSX files.

Datasets can contain numerical measurements, feature and sample identifiers,
and metadata annotations on either or both axes. When biological orientation
cannot be reliably inferred, the platform requests explicit confirmation.

Example templates:

- [Minimal data template](public/templates/clusterchirp_minimal_template.tsv)
- [Complete data template with metadata](public/templates/clusterchirp_complete_template.tsv)

The web application's data preparation guide provides further instructions
and examples.

## Development Setup

### Prerequisites

- Node.js >= 20 (Node.js 24 is used by the Docker build)
- Python 3.11+
- Backend repo: [GumusLab/HeatmapBackend](https://github.com/GumusLab/HeatmapBackend)

### Frontend

```bash
npm install
npm start
```

Runs on [http://localhost:3000](http://localhost:3000).

### Backend

See the [HeatmapBackend](https://github.com/GumusLab/HeatmapBackend) repo for backend setup instructions.

## Architecture

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, deck.gl, MUI |
| Backend | Django, Django REST Framework |
| Clustering | scipy, scikit-learn, numba |
| AI Chat | OpenAI GPT-4o-mini |
| Docker | Nginx + Gunicorn (Docker Compose) |

## Testing and Validation

For v2.3.0, both frontend and backend container images have been validated
through local end-to-end Docker and Docker Compose smoke testing.

The backend structured-import regression suite passed all 122 tests inside
the backend container. Automated backend image publication includes this
regression test suite.

## Citation

If you use ClusterChirp in your research, please cite:

> Rawal, O., et al. "ClusterChirp: A GPU-accelerated Web Server for Natural Language-Guided Interactive Visualization and Analysis of Large Omics Data." arXiv preprint (2026).
> [https://doi.org/10.48550/arXiv.2602.08280](https://doi.org/10.48550/arXiv.2602.08280)

## License

The original ClusterChirp software is licensed under the
GNU Affero General Public License, version 3.0
([AGPL-3.0](LICENSE)).

Third-party software, dependencies, datasets, and other
assets remain subject to their respective licensing terms.

## Project and Availability

This project is developed by the [Gumus Lab](https://github.com/GumusLab) at the Icahn School of Medicine at Mount Sinai.

The public ClusterChirp web server is freely accessible without registration.
