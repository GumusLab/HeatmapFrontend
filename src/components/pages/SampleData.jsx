import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

const DATA_PREPARATION_PROMPT = `Prepare my dataset for ClusterChirp.

I am attaching a biological or omics dataset that I want to upload into ClusterChirp, a web-based platform for interactive exploration of high-dimensional data.

Please inspect the source file and prepare a clean, ClusterChirp-compatible tab-separated values (.tsv) file.

EXPECTED DATA STRUCTURE

ClusterChirp expects a feature-by-sample matrix:
- Each data row represents one biological feature, such as a gene, protein, transcript, or other measured feature.
- Each measurement column represents one sample.
- The first column of the feature rows contains feature identifiers.
- Sample identifiers appear in the first row, after any feature-metadata columns.
- Optional feature metadata belongs in columns immediately after the feature identifier.
- Optional sample metadata belongs in rows immediately below the sample-identifier row.
- Numerical measurements occupy the intersection of feature rows and sample columns.

METADATA FORMATTING

Represent metadata cells as "Field: Value".
Examples:
- Gene Type: Protein-coding
- Pathway: Cell cycle
- Condition: Treated
- Tissue: Liver

Metadata is optional. The dataset may contain:
1. Feature and sample metadata.
2. Feature metadata only.
3. Sample metadata only.
4. No metadata.

PRESERVE THE SOURCE DATA

- Preserve every feature identifier and sample identifier exactly, including capitalization, punctuation, symbols, and leading zeros.
- Preserve metadata field names and values; do not rename or recode them.
- Do not convert identifiers into dates or numbers.
- Preserve all measurement values and their original feature/sample alignment.
- Keep missing measurements blank. Do not replace them with zero, estimate them, or impute them.
- Do not invent metadata, identifiers, or measurements.
- Do not remove duplicate rows or columns unless I explicitly ask you to.
- If the source is an Excel workbook, use the first worksheet unless I specify another worksheet.

VALIDATE THE OUTPUT

Before returning the file:
- Confirm that every row has the same number of tab-separated columns.
- Confirm that sample identifiers are in the first row and feature identifiers are in the first column of the data rows.
- Confirm that metadata is on the correct axis and uses "Field: Value" formatting.
- Confirm that measurement cells contain numeric values or are blank.
- Check that no identifiers, metadata, or measurements were silently lost or changed.

OUTPUT

Return a downloadable .tsv file. Also provide a concise validation summary stating:
- The number of features and samples.
- Which metadata fields were retained on each axis.
- The number of blank/missing measurement cells.
- Any assumptions, warnings, or unresolved ambiguities.

If the source layout is ambiguous and you cannot confidently determine the feature identifiers, sample identifiers, metadata, or measurement matrix, ask me before making changes. Do not guess.`;

const templateFiles = {
  complete: "clusterchirp_complete_template.tsv",
  minimal: "clusterchirp_minimal_template.tsv"
};

const publicBase = (process.env.PUBLIC_URL || "").replace(/\/$/, "");

function templateHref(filename) {
  return `${publicBase}/templates/${filename}`;
}

function SectionHeading({ eyebrow, title, description, id }) {
  return (
    <Box id={id} sx={{ mb: 2.5, scrollMarginTop: "92px" }}>
      <Typography
        variant="overline"
        sx={{ color: "#1976a8", fontWeight: 800, letterSpacing: 1.2 }}
      >
        {eyebrow}
      </Typography>
      <Typography
        variant="h4"
        sx={{
          color: "#18364d",
          fontWeight: 750,
          fontSize: { xs: "1.55rem", md: "1.9rem" },
          lineHeight: 1.2,
          mb: 0.8
        }}
      >
        {title}
      </Typography>
      {description && (
        <Typography sx={{ color: "#5b7082", maxWidth: 780, lineHeight: 1.65 }}>
          {description}
        </Typography>
      )}
    </Box>
  );
}

function SampleData() {
  const [copyStatus, setCopyStatus] = useState("idle");

  const handleCopyPrompt = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(DATA_PREPARATION_PROMPT);
      } else {
        throw new Error("Clipboard API unavailable");
      }
      setCopyStatus("copied");
    } catch (error) {
      try {
        const textArea = document.createElement("textarea");
        textArea.value = DATA_PREPARATION_PROMPT;
        textArea.setAttribute("readonly", "");
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.select();
        const copied = document.execCommand("copy");
        document.body.removeChild(textArea);
        setCopyStatus(copied ? "copied" : "error");
      } catch (fallbackError) {
        setCopyStatus("error");
      }
    }
  };

  const exampleRows = [
    ["", "", "", "Sample_01", "Sample_02", "Sample_03"],
    ["", "", "", "Condition: Control", "Condition: Treated", "Condition: Control"],
    ["", "", "", "Tissue: Liver", "Tissue: Liver", "Tissue: Brain"],
    ["TP53", "Gene Type: Protein-coding", "Pathway: Cell cycle", "2.1", "3.4", "2.5"],
    ["BRCA1", "Gene Type: Protein-coding", "Pathway: DNA repair", "1.8", "2.7", "2.0"],
    ["MALAT1", "Gene Type: Long non-coding RNA", "Pathway: RNA regulation", "5.2", "4.8", "5.6"]
  ];

  const metadataLayouts = [
    {
      title: "Metadata on both axes",
      description: "Feature annotations and sample annotations are both included.",
      layout: "Sample IDs + sample metadata\nFeature IDs + feature metadata + measurements"
    },
    {
      title: "Feature metadata only",
      description: "Annotations describe each gene, protein, or other feature.",
      layout: "Feature ID | Feature metadata | Measurements"
    },
    {
      title: "Sample metadata only",
      description: "Annotations describe each sample or experimental condition.",
      layout: "Sample IDs + sample metadata\nFeature IDs + measurements"
    },
    {
      title: "No metadata",
      description: "A simple numerical matrix with feature and sample identifiers.",
      layout: "Feature ID | Sample_01 | Sample_02 | ..."
    }
  ];

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f4f7fa", color: "#243746" }}>
      {/* Persistent page header */}
      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          bgcolor: "rgba(255,255,255,0.96)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid #e1e8ee"
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems={{ xs: "stretch", sm: "center" }}
            justifyContent="space-between"
            spacing={1}
            sx={{ py: 1.15 }}
          >
            <Typography
              variant="overline"
              sx={{ color: "#587187", fontWeight: 800, letterSpacing: 1.05 }}
            >
              CLUSTERCHIRP / DATA PREPARATION
            </Typography>
            <Button
              component={RouterLink}
              to="/"
              variant="contained"
              color="primary"
              sx={{
                alignSelf: { xs: "flex-start", sm: "auto" },
                textTransform: "none",
                fontWeight: 700,
                px: 2.2,
                borderRadius: 2
              }}
            >
              ← Return to ClusterChirp
            </Button>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 2.5, md: 3.5 } }}>
        {/* Compact introduction */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 3 },
            mb: 2.2,
            borderRadius: 3,
            color: "#fff",
            background: "linear-gradient(115deg, #173f5b 0%, #267b98 100%)"
          }}
        >
          <Typography
            variant="overline"
            sx={{ color: "#c6e5f2", fontWeight: 800, letterSpacing: 1.3 }}
          >
            QUICK START
          </Typography>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 800,
              fontSize: { xs: "1.8rem", sm: "2.2rem", md: "2.55rem" },
              lineHeight: 1.12,
              mb: 1
            }}
          >
            Prepare your data for ClusterChirp
          </Typography>
          <Typography
            sx={{
              color: "#e4f1f7",
              maxWidth: 780,
              fontSize: { xs: "0.95rem", md: "1.02rem" },
              lineHeight: 1.6
            }}
          >
            Get your omics dataset ready for interactive exploration. Use an AI
            assistant to help organize your file, or start with a downloadable
            TSV template.
          </Typography>
        </Paper>

        {/* The two primary actions are deliberately above the fold */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1.08fr 0.92fr" },
            gap: 2
          }}
        >
          <Card
            elevation={0}
            sx={{
              height: "100%",
              border: "1px solid #b9d8e8",
              borderRadius: 3,
              boxShadow: "0 3px 14px rgba(24,65,91,0.045)"
            }}
          >
            <CardContent sx={{ p: { xs: 2.3, md: 2.7 }, "&:last-child": { pb: 2.7 } }}>
              <Stack spacing={1.5}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Chip
                    label="AI-ASSISTED"
                    size="small"
                    sx={{ bgcolor: "#e5f3fa", color: "#17658c", fontWeight: 800 }}
                  />
                  <Typography variant="caption" sx={{ color: "#607789" }}>
                    Recommended if your spreadsheet needs reorganizing
                  </Typography>
                </Stack>
                <Typography variant="h5" sx={{ color: "#18364d", fontWeight: 750 }}>
                  Prepare your data with an AI assistant
                </Typography>
                <Typography sx={{ color: "#5b7082", lineHeight: 1.55, fontSize: "0.94rem" }}>
                  Attach your spreadsheet to an AI tool, copy the prompt below,
                  and ask it to return a ClusterChirp-compatible TSV file.
                </Typography>

                <Button
                  variant="contained"
                  onClick={handleCopyPrompt}
                  fullWidth
                  sx={{
                    py: 1.15,
                    bgcolor: "#176f99",
                    textTransform: "none",
                    fontWeight: 750,
                    "&:hover": { bgcolor: "#125d82" }
                  }}
                >
                  {copyStatus === "copied" ? "✓ Prompt copied" : "▣ Copy AI preparation prompt"}
                </Button>

                <TextField
                  label="Full prompt (scroll to review)"
                  value={DATA_PREPARATION_PROMPT}
                  multiline
                  minRows={6}
                  maxRows={7}
                  fullWidth
                  variant="outlined"
                  InputProps={{ readOnly: true }}
                  inputProps={{
                    "aria-label": "Full ClusterChirp AI data preparation prompt"
                  }}
                  sx={{
                    "& .MuiInputLabel-root": {
                      color: "#607789",
                      fontSize: "0.84rem"
                    },
                    "& .MuiOutlinedInput-root": {
                      alignItems: "flex-start",
                      bgcolor: "#f8fafc",
                      borderRadius: 2
                    },
                    "& .MuiInputBase-input": {
                      fontFamily: "monospace",
                      fontSize: "0.72rem",
                      lineHeight: 1.55,
                      color: "#40596d"
                    }
                  }}
                />

                {copyStatus === "error" && (
                  <Alert severity="warning" sx={{ py: 0 }}>
                    Copying was blocked by the browser. Please try again or select
                    the prompt from the page source.
                  </Alert>
                )}

                <Divider />
                <Typography variant="subtitle2" sx={{ color: "#314c60", fontWeight: 750 }}>
                  Open an AI assistant
                </Typography>
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                  <Button
                    component="a"
                    href="https://chatgpt.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outlined"
                    size="small"
                    sx={{ textTransform: "none", fontWeight: 700 }}
                  >
                    ChatGPT ↗
                  </Button>
                  <Button
                    component="a"
                    href="https://claude.ai/"
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outlined"
                    size="small"
                    sx={{ textTransform: "none", fontWeight: 700 }}
                  >
                    Claude ↗
                  </Button>
                  <Button
                    component="a"
                    href="https://gemini.google.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outlined"
                    size="small"
                    sx={{ textTransform: "none", fontWeight: 700 }}
                  >
                    Gemini ↗
                  </Button>
                </Stack>
                <Typography variant="caption" sx={{ color: "#718596", lineHeight: 1.5 }}>
                  Review the generated file and its validation summary before
                  uploading it to ClusterChirp.
                </Typography>
              </Stack>
            </CardContent>
          </Card>

          <Card
            elevation={0}
            sx={{
              height: "100%",
              border: "1px solid #dce5ec",
              borderRadius: 3,
              boxShadow: "0 3px 14px rgba(24,65,91,0.035)"
            }}
          >
            <CardContent sx={{ p: { xs: 2.3, md: 2.7 }, "&:last-child": { pb: 2.7 } }}>
              <Stack spacing={1.5}>
                <Chip
                  label="TSV TEMPLATES"
                  size="small"
                  sx={{ alignSelf: "flex-start", bgcolor: "#edf2f6", color: "#506779", fontWeight: 800 }}
                />
                <Typography variant="h5" sx={{ color: "#18364d", fontWeight: 750 }}>
                  Start with a template
                </Typography>
                <Typography sx={{ color: "#5b7082", lineHeight: 1.55, fontSize: "0.94rem" }}>
                  Download an example, then replace the sample identifiers,
                  annotations, and measurements with your own data.
                </Typography>

                <Box sx={{ border: "1px solid #b9d8e8", borderRadius: 2, p: 1.6 }}>
                  <Stack spacing={0.7}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                      <Typography sx={{ fontWeight: 750, color: "#24445b" }}>
                        Complete example
                      </Typography>
                      <Chip label="Recommended" size="small" color="primary" variant="outlined" />
                    </Stack>
                    <Typography variant="body2" sx={{ color: "#657b8d" }}>
                      Feature and sample metadata.
                    </Typography>
                    <Button
                      component="a"
                      href={templateHref(templateFiles.complete)}
                      download={templateFiles.complete}
                      variant="contained"
                      fullWidth
                      sx={{ mt: 0.5, textTransform: "none", fontWeight: 750 }}
                    >
                      ↓ Download complete TSV
                    </Button>
                  </Stack>
                </Box>

                <Box sx={{ border: "1px solid #e0e7ed", borderRadius: 2, p: 1.6 }}>
                  <Stack spacing={0.7}>
                    <Typography sx={{ fontWeight: 750, color: "#24445b" }}>
                      Minimal example
                    </Typography>
                    <Typography variant="body2" sx={{ color: "#657b8d" }}>
                      Feature IDs, sample IDs, and measurements only.
                    </Typography>
                    <Button
                      component="a"
                      href={templateHref(templateFiles.minimal)}
                      download={templateFiles.minimal}
                      variant="outlined"
                      fullWidth
                      sx={{ mt: 0.5, textTransform: "none", fontWeight: 750 }}
                    >
                      ↓ Download minimal TSV
                    </Button>
                  </Stack>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Box>

        {/* Supported formats remain visible near the top */}
        <Paper
          elevation={0}
          sx={{
            mt: 2,
            p: { xs: 1.7, md: 2 },
            border: "1px solid #e0e8ee",
            borderRadius: 2.5,
            bgcolor: "#fff"
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems={{ xs: "flex-start", sm: "center" }}
            justifyContent="space-between"
            spacing={1.2}
          >
            <Box>
              <Typography sx={{ color: "#29465b", fontWeight: 750 }}>
                Supported upload formats
              </Typography>
              <Typography variant="caption" sx={{ color: "#718596" }}>
                Templates are provided in TSV format only.
              </Typography>
            </Box>
            <Stack direction="row" spacing={0.8} useFlexGap flexWrap="wrap">
              {["CSV", "TSV", "TXT", "XLSX"].map((format) => (
                <Chip
                  key={format}
                  label={format}
                  size="small"
                  variant="outlined"
                  sx={{ fontWeight: 750, bgcolor: "#f8fbfd" }}
                />
              ))}
            </Stack>
          </Stack>
        </Paper>

        <Box sx={{ mt: 2, mb: 4 }}>
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            <Button href="#data-structure" size="small" variant="text" sx={{ textTransform: "none" }}>
              Data structure ↓
            </Button>
            <Button href="#file-formats" size="small" variant="text" sx={{ textTransform: "none" }}>
              File-format details ↓
            </Button>
            <Button href="#upload-checklist" size="small" variant="text" sx={{ textTransform: "none" }}>
              Before uploading ↓
            </Button>
          </Stack>
        </Box>

        {/* Detailed guidance is secondary, below the quick-start actions */}
        <Box component="section" sx={{ mb: 5 }}>
          <SectionHeading
            id="data-structure"
            eyebrow="01 · DATA STRUCTURE"
            title="How should your dataset be organized?"
            description="ClusterChirp uses a feature-by-sample numerical matrix. Feature identifiers run down the first column, sample identifiers run across the top, and optional metadata can describe either axis."
          />

          <Paper elevation={0} sx={{ border: "1px solid #dfe7ed", borderRadius: 2.5, overflow: "hidden" }}>
            <Box sx={{ p: 2, borderBottom: "1px solid #e5ebf0", bgcolor: "#fff" }}>
              <Typography sx={{ color: "#29465b", fontWeight: 750 }}>
                Example: metadata on both axes
              </Typography>
              <Typography variant="body2" sx={{ color: "#718596" }}>
                The first three columns contain feature identifiers and feature annotations.
                Sample identifiers and sample metadata begin after those columns.
              </Typography>
            </Box>
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table size="small" aria-label="Example ClusterChirp data structure">
                <TableHead>
                  <TableRow sx={{ bgcolor: "#eaf2f7" }}>
                    {exampleRows[0].map((cell, index) => (
                      <TableCell
                        key={index}
                        align={index >= 3 ? "center" : "left"}
                        sx={{
                          fontWeight: 800,
                          color: "#29465b",
                          whiteSpace: "nowrap",
                          minWidth: index < 3 ? 135 : 115
                        }}
                      >
                        {cell || (index === 0 ? "Feature ID" : index === 1 ? "Feature metadata" : "Feature metadata")}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {exampleRows.slice(1).map((row, rowIndex) => (
                    <TableRow key={rowIndex} sx={{ bgcolor: rowIndex < 2 ? "#f7fafc" : "#fff" }}>
                      {row.map((cell, cellIndex) => (
                        <TableCell
                          key={cellIndex}
                          sx={{
                            whiteSpace: "nowrap",
                            fontSize: "0.8rem",
                            color: cellIndex < 3 ? "#34536b" : "#29465b",
                            fontWeight: rowIndex >= 2 && cellIndex < 3 ? 650 : 400
                          }}
                        >
                          {cell}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <Box sx={{ p: 1.5, bgcolor: "#fff", borderTop: "1px solid #e5ebf0" }}>
              <Typography variant="caption" sx={{ color: "#718596" }}>
                Metadata entries use “Field: Value”. Numeric cells contain measurements.
              </Typography>
            </Box>
          </Paper>

          <Alert severity="info" sx={{ mt: 1.8, borderRadius: 2 }}>
            Metadata is optional. It can be included on both axes, on the feature
            axis only, on the sample axis only, or omitted entirely.
          </Alert>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 1.5,
              mt: 1.8
            }}
          >
            {metadataLayouts.map((item) => (
              <Paper
                key={item.title}
                elevation={0}
                sx={{ p: 2, border: "1px solid #e0e8ee", borderRadius: 2.3, bgcolor: "#fff" }}
              >
                <Typography sx={{ color: "#29465b", fontWeight: 750, mb: 0.5 }}>
                  {item.title}
                </Typography>
                <Typography variant="body2" sx={{ color: "#687f91", mb: 1.3 }}>
                  {item.description}
                </Typography>
                <Box
                  component="pre"
                  sx={{
                    m: 0,
                    p: 1.2,
                    borderRadius: 1.5,
                    bgcolor: "#f3f6f9",
                    color: "#49647a",
                    fontSize: "0.74rem",
                    lineHeight: 1.6,
                    whiteSpace: "pre-wrap",
                    fontFamily: "monospace"
                  }}
                >
                  {item.layout}
                </Box>
              </Paper>
            ))}
          </Box>
        </Box>

        <Divider sx={{ mb: 4 }} />

        <Box component="section" sx={{ mb: 5 }}>
          <SectionHeading
            id="file-formats"
            eyebrow="02 · FILE FORMATS"
            title="Supported file formats"
            description="Upload tabular data in one of the formats below. The importer detects common text delimiters automatically."
          />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(4, 1fr)" },
              gap: 1.2,
              mb: 1.5
            }}
          >
            {[
              ["CSV", "Comma-separated values"],
              ["TSV", "Tab-separated values"],
              ["TXT", "Delimited plain text"],
              ["XLSX", "Modern Excel workbook"]
            ].map(([name, detail]) => (
              <Paper key={name} elevation={0} sx={{ p: 1.7, border: "1px solid #e0e8ee", borderRadius: 2, bgcolor: "#fff" }}>
                <Typography sx={{ color: "#176b91", fontWeight: 800, fontSize: "1.15rem" }}>
                  {name}
                </Typography>
                <Typography variant="caption" sx={{ color: "#718596" }}>
                  {detail}
                </Typography>
              </Paper>
            ))}
          </Box>

          <Paper elevation={0} sx={{ p: 2.2, border: "1px solid #e0e8ee", borderRadius: 2.3, bgcolor: "#fff" }}>
            <Typography sx={{ color: "#29465b", fontWeight: 750, mb: 1 }}>
              File-format notes
            </Typography>
            <Stack spacing={0.7}>
              <Typography variant="body2" sx={{ color: "#5b7082" }}>
                <strong>Delimited text:</strong> Tab, comma, semicolon, and pipe delimiters are detected.
              </Typography>
              <Typography variant="body2" sx={{ color: "#5b7082" }}>
                <strong>Text encoding:</strong> UTF-8, UTF-8 with BOM, Windows-1252, and Latin-1 are supported.
              </Typography>
              <Typography variant="body2" sx={{ color: "#5b7082" }}>
                <strong>Excel:</strong> XLSX workbooks are read from the first worksheet.
              </Typography>
              <Typography variant="body2" sx={{ color: "#5b7082" }}>
                <strong>Not supported:</strong> Legacy XLS and JSON files. Save legacy Excel workbooks as XLSX before uploading.
              </Typography>
            </Stack>
          </Paper>
        </Box>

        <Divider sx={{ mb: 4 }} />

        <Box component="section" sx={{ mb: 4 }}>
          <SectionHeading
            id="upload-checklist"
            eyebrow="03 · FINAL CHECK"
            title="Before uploading"
            description="A few quick checks can prevent common formatting problems."
          />

          <Paper elevation={0} sx={{ p: { xs: 2, md: 2.5 }, border: "1px solid #e0e8ee", borderRadius: 2.3, bgcolor: "#fff" }}>
            <Stack spacing={1.25}>
              {[
                "Each data row represents one biological feature, and each measurement column represents one sample.",
                "Feature and sample identifiers are present and consistently aligned.",
                "Metadata is placed on the corresponding feature or sample axis.",
                "Measurement cells contain numeric values; missing measurements are left blank rather than replaced with zero.",
                "The file is saved as CSV, TSV, TXT, or XLSX."
              ].map((item) => (
                <Stack key={item} direction="row" spacing={1.2} alignItems="flex-start">
                  <Typography sx={{ color: "#16845b", fontWeight: 800, lineHeight: 1.5 }}>
                    ✓
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#536d80", lineHeight: 1.55 }}>
                    {item}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Paper>
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.2, md: 2.8 },
            borderRadius: 2.5,
            bgcolor: "#e8f1f6",
            border: "1px solid #d9e7ef"
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems={{ xs: "flex-start", sm: "center" }}
            justifyContent="space-between"
            spacing={1.5}
          >
            <Box>
              <Typography sx={{ color: "#24465d", fontWeight: 800 }}>
                Ready to explore your data?
              </Typography>
              <Typography variant="body2" sx={{ color: "#5b7082" }}>
                Return to ClusterChirp and upload your prepared dataset.
              </Typography>
            </Box>
            <Button
              component={RouterLink}
              to="/"
              variant="contained"
              sx={{ textTransform: "none", fontWeight: 750, whiteSpace: "nowrap" }}
            >
              Return to ClusterChirp
            </Button>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}

export default SampleData;
