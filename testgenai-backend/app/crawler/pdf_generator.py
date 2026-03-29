import io
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table,
    TableStyle, HRFlowable, KeepTogether
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from datetime import datetime

# ── Color Palette ─────────────────────────────────────────────────────────────
VIOLET      = colors.HexColor("#7c3aed")
VIOLET_LITE = colors.HexColor("#ede9fe")
GREEN       = colors.HexColor("#16a34a")
GREEN_LITE  = colors.HexColor("#dcfce7")
RED         = colors.HexColor("#dc2626")
RED_LITE    = colors.HexColor("#fee2e2")
ORANGE      = colors.HexColor("#ea580c")
ORANGE_LITE = colors.HexColor("#ffedd5")
YELLOW_LITE = colors.HexColor("#fef9c3")
GRAY_DARK   = colors.HexColor("#1f2937")
GRAY_MID    = colors.HexColor("#6b7280")
GRAY_LITE   = colors.HexColor("#f3f4f6")
WHITE       = colors.white
BLACK       = colors.HexColor("#111827")


def severity_colors(severity: str):
    return {
        "critical": (RED,      RED_LITE),
        "major":    (ORANGE,   ORANGE_LITE),
        "minor":    (colors.HexColor("#ca8a04"), YELLOW_LITE),
    }.get(severity, (GRAY_MID, GRAY_LITE))


def generate_pdf_report(
    website_url:  str,
    report_data:  dict,
    test_cases:   list,
    created_at:   str,
) -> bytes:
    """
    Generate a full PDF report and return as bytes.
    """
    buffer = io.BytesIO()
    doc    = SimpleDocTemplate(
        buffer,
        pagesize      = A4,
        leftMargin    = 20*mm,
        rightMargin   = 20*mm,
        topMargin     = 20*mm,
        bottomMargin  = 20*mm,
    )

    styles  = getSampleStyleSheet()
    story   = []

    # ── Custom Styles ──────────────────────────────────────────────────────────
    title_style = ParagraphStyle(
        "title", fontSize=22, textColor=WHITE,
        fontName="Helvetica-Bold", alignment=TA_LEFT, spaceAfter=4,
    )
    subtitle_style = ParagraphStyle(
        "subtitle", fontSize=10, textColor=colors.HexColor("#c4b5fd"),
        fontName="Helvetica", alignment=TA_LEFT,
    )
    section_style = ParagraphStyle(
        "section", fontSize=13, textColor=VIOLET,
        fontName="Helvetica-Bold", spaceBefore=12, spaceAfter=6,
    )
    body_style = ParagraphStyle(
        "body", fontSize=9, textColor=GRAY_DARK,
        fontName="Helvetica", spaceAfter=4, leading=14,
    )
    small_style = ParagraphStyle(
        "small", fontSize=8, textColor=GRAY_MID,
        fontName="Helvetica", spaceAfter=2,
    )
    center_style = ParagraphStyle(
        "center", fontSize=9, textColor=GRAY_DARK,
        fontName="Helvetica", alignment=TA_CENTER,
    )

   # ── Header Banner ──────────────────────────────────────────────────────────
    header_data = [[
        Paragraph('<font color="white"><b>TestGenAI</b></font>', 
            ParagraphStyle("h", fontSize=22, fontName="Helvetica-Bold", spaceAfter=2)),
        Paragraph('<font color="#c4b5fd">Automated Web Testing Report</font>',
            ParagraphStyle("s", fontSize=10, fontName="Helvetica", alignment=TA_RIGHT)),
    ]]
    header_table = Table(header_data, colWidths=[90*mm, 80*mm])
    header_table.setStyle(TableStyle([
        ("BACKGROUND",  (0,0), (-1,-1), VIOLET),
        ("ROWPADDING",  (0,0), (-1,-1), 12),
        ("VALIGN",      (0,0), (-1,-1), "MIDDLE"),
        ("BOX",         (0,0), (-1,-1), 0,   VIOLET),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 8*mm))

    # ── Meta Info ──────────────────────────────────────────────────────────────
    story.append(Paragraph("Report Details", section_style))
    meta = [
        ["Website",     website_url],
        ["Generated",   created_at],
        ["AI Score",    f"{report_data.get('ai_score', 0)}%"],
        ["Duration",    report_data.get('duration', 'N/A')],
        ["NLP Tests",   str(report_data.get('nlp_tests', 0))],
    ]
    meta_table = Table(meta, colWidths=[40*mm, 130*mm])
    meta_table.setStyle(TableStyle([
        ("FONTNAME",     (0,0), (0,-1), "Helvetica-Bold"),
        ("FONTSIZE",     (0,0), (-1,-1), 9),
        ("TEXTCOLOR",    (0,0), (0,-1), GRAY_MID),
        ("TEXTCOLOR",    (1,0), (1,-1), BLACK),
        ("ROWPADDING",   (0,0), (-1,-1), 5),
        ("LINEBELOW",    (0,0), (-1,-1), 0.3, GRAY_LITE),
        ("BACKGROUND",   (0,0), (-1,0), GRAY_LITE),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 6*mm))

    # ── Summary Stats ──────────────────────────────────────────────────────────
    story.append(Paragraph("Test Summary", section_style))
    total    = report_data.get("total_cases", 0)
    passed   = report_data.get("passed", 0)
    failed   = report_data.get("failed", 0)
    coverage = report_data.get("coverage", 0)

    stats_data = [
        ["Total Cases", "Passed", "Failed", "Coverage"],
        [str(total),    str(passed), str(failed), f"{coverage}%"],
    ]
    stats_table = Table(stats_data, colWidths=[42*mm]*4)
    stats_table.setStyle(TableStyle([
        ("FONTNAME",    (0,0), (-1,0),  "Helvetica-Bold"),
        ("FONTNAME",    (0,1), (-1,1),  "Helvetica-Bold"),
        ("FONTSIZE",    (0,0), (-1,0),  9),
        ("FONTSIZE",    (0,1), (-1,1),  18),
        ("TEXTCOLOR",   (0,0), (-1,0),  GRAY_MID),
        ("TEXTCOLOR",   (0,1), (0,1),   VIOLET),
        ("TEXTCOLOR",   (1,1), (1,1),   GREEN),
        ("TEXTCOLOR",   (2,1), (2,1),   RED),
        ("TEXTCOLOR",   (3,1), (3,1),   ORANGE),
        ("ALIGN",       (0,0), (-1,-1), "CENTER"),
        ("ROWPADDING",  (0,0), (-1,-1), 8),
        ("BACKGROUND",  (0,0), (-1,0),  GRAY_LITE),
        ("BACKGROUND",  (0,1), (-1,1),  WHITE),
        ("BOX",         (0,0), (-1,-1), 0.5, GRAY_LITE),
        ("INNERGRID",   (0,0), (-1,-1), 0.3, GRAY_LITE),
    ]))
    story.append(stats_table)
    story.append(Spacer(1, 6*mm))

    # ── NLP Summary ────────────────────────────────────────────────────────────
    story.append(Paragraph("NLP Intelligence Summary", section_style))
    nlp_text = (
        f"<b>{report_data.get('nlp_tests', 0)} NLP-generated tests</b> were executed on this site. "
        f"The AI analysed the semantic intent of UI elements — forms, buttons, navigation links, "
        f"and input fields — and automatically generated contextually relevant test scenarios. "
        f"This approach requires no manual scripting and adapts to any website structure."
    )
    story.append(Paragraph(nlp_text, body_style))
    story.append(Spacer(1, 4*mm))

    # ── Bug Report ─────────────────────────────────────────────────────────────
    bugs = [c for c in test_cases if c.get("status") == "failed" and c.get("severity")]
    story.append(Paragraph(f"Bugs Detected — {len(bugs)} issue(s)", section_style))

    if not bugs:
        story.append(Paragraph("✓ No bugs detected. All tests passed successfully.", body_style))
    else:
        bug_rows = [["#", "Bug Description", "Severity", "Duration"]]
        for i, bug in enumerate(bugs, 1):
            sev        = bug.get("severity", "minor")
            clr, bg    = severity_colors(sev)
            bug_rows.append([
                str(i),
                bug.get("name", "")[:70],
                sev.upper(),
                bug.get("duration", "—"),
            ])

        bug_table = Table(bug_rows, colWidths=[8*mm, 110*mm, 22*mm, 18*mm])
        style_cmds = [
            ("FONTNAME",   (0,0), (-1,0),  "Helvetica-Bold"),
            ("FONTSIZE",   (0,0), (-1,-1), 8),
            ("BACKGROUND", (0,0), (-1,0),  GRAY_DARK),
            ("TEXTCOLOR",  (0,0), (-1,0),  WHITE),
            ("ROWPADDING", (0,0), (-1,-1), 5),
            ("ALIGN",      (0,0), (0,-1),  "CENTER"),
            ("ALIGN",      (2,0), (2,-1),  "CENTER"),
            ("ALIGN",      (3,0), (3,-1),  "CENTER"),
            ("LINEBELOW",  (0,0), (-1,-1), 0.3, GRAY_LITE),
            ("BOX",        (0,0), (-1,-1), 0.5, GRAY_LITE),
        ]
        # Color severity cells
        for i, bug in enumerate(bugs, 1):
            sev     = bug.get("severity", "minor")
            clr, bg = severity_colors(sev)
            style_cmds += [
                ("BACKGROUND", (2,i), (2,i), bg),
                ("TEXTCOLOR",  (2,i), (2,i), clr),
                ("FONTNAME",   (2,i), (2,i), "Helvetica-Bold"),
            ]
            if i % 2 == 0:
                style_cmds.append(("BACKGROUND", (0,i), (1,i), GRAY_LITE))
                style_cmds.append(("BACKGROUND", (3,i), (3,i), GRAY_LITE))

        bug_table.setStyle(TableStyle(style_cmds))
        story.append(bug_table)

    story.append(Spacer(1, 6*mm))

    # ── All Test Cases ─────────────────────────────────────────────────────────
    story.append(Paragraph("All Test Cases", section_style))
    case_rows = [["#", "Test Name", "Type", "Status", "Duration"]]

    for i, tc in enumerate(test_cases, 1):
        status = tc.get("status", "")
        case_rows.append([
            str(i),
            tc.get("name", "")[:60],
            tc.get("type", "").upper(),
            status.upper(),
            tc.get("duration", "—"),
        ])

    case_table = Table(case_rows, colWidths=[8*mm, 100*mm, 18*mm, 18*mm, 18*mm])
    case_style = [
        ("FONTNAME",   (0,0),  (-1,0),  "Helvetica-Bold"),
        ("FONTSIZE",   (0,0),  (-1,-1), 7.5),
        ("BACKGROUND", (0,0),  (-1,0),  GRAY_DARK),
        ("TEXTCOLOR",  (0,0),  (-1,0),  WHITE),
        ("ROWPADDING", (0,0),  (-1,-1), 4),
        ("ALIGN",      (0,0),  (0,-1),  "CENTER"),
        ("ALIGN",      (2,0),  (-1,-1), "CENTER"),
        ("LINEBELOW",  (0,0),  (-1,-1), 0.3, GRAY_LITE),
        ("BOX",        (0,0),  (-1,-1), 0.5, GRAY_LITE),
    ]
    for i, tc in enumerate(test_cases, 1):
        status = tc.get("status", "")
        if status == "passed":
            case_style.append(("TEXTCOLOR", (3,i), (3,i), GREEN))
        else:
            case_style.append(("TEXTCOLOR", (3,i), (3,i), RED))
        if i % 2 == 0:
            case_style.append(("BACKGROUND", (0,i), (-1,i), GRAY_LITE))

    case_table.setStyle(TableStyle(case_style))
    story.append(case_table)
    story.append(Spacer(1, 8*mm))

    # ── Footer ─────────────────────────────────────────────────────────────────
    story.append(HRFlowable(width="100%", thickness=0.5, color=VIOLET))
    story.append(Spacer(1, 3*mm))
    footer_text = (
        f"Generated by TestGenAI · Automated Web Testing Framework · "
        f"Pratham P Kumar · NNM24MC104 · NMAMIT · MCA 2024-2026"
    )
    story.append(Paragraph(footer_text, small_style))

    doc.build(story)
    buffer.seek(0)
    return buffer.read()

def generate_all_reports_pdf(all_data: list) -> bytes:
    """
    Generate a combined PDF report for ALL test runs.
    all_data = list of { website_url, report_data, test_cases, created_at }
    """
    buffer = io.BytesIO()
    doc    = SimpleDocTemplate(
        buffer,
        pagesize     = A4,
        leftMargin   = 20*mm,
        rightMargin  = 20*mm,
        topMargin    = 20*mm,
        bottomMargin = 20*mm,
    )

    styles = getSampleStyleSheet()
    story  = []

    title_style = ParagraphStyle(
        "title", fontSize=22, textColor=WHITE,
        fontName="Helvetica-Bold", alignment=TA_LEFT,
    )
    sub_style = ParagraphStyle(
        "sub", fontSize=10, textColor=colors.HexColor("#c4b5fd"),
        fontName="Helvetica", alignment=TA_RIGHT,
    )
    section_style = ParagraphStyle(
        "section", fontSize=13, textColor=VIOLET,
        fontName="Helvetica-Bold", spaceBefore=10, spaceAfter=5,
    )
    body_style = ParagraphStyle(
        "body", fontSize=9, textColor=GRAY_DARK,
        fontName="Helvetica", spaceAfter=4, leading=14,
    )
    small_style = ParagraphStyle(
        "small", fontSize=8, textColor=GRAY_MID,
        fontName="Helvetica", spaceAfter=2,
    )
    site_style = ParagraphStyle(
        "site", fontSize=11, textColor=BLACK,
        fontName="Helvetica-Bold", spaceBefore=8, spaceAfter=4,
    )

    # ── Master Header ──────────────────────────────────────────────────────────
    header_data = [[
        Paragraph('<font color="white"><b>TestGenAI</b></font>', title_style),
        Paragraph('<font color="#c4b5fd">Full Test Suite Export</font>', sub_style),
    ]]
    header_table = Table(header_data, colWidths=[90*mm, 80*mm])
    header_table.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), VIOLET),
        ("ROWPADDING", (0,0), (-1,-1), 12),
        ("VALIGN",     (0,0), (-1,-1), "MIDDLE"),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 5*mm))

    # ── Master Summary ─────────────────────────────────────────────────────────
    total_sites   = len(all_data)
    total_cases   = sum(d["report_data"].get("total_cases", 0) for d in all_data)
    total_passed  = sum(d["report_data"].get("passed",      0) for d in all_data)
    total_failed  = sum(d["report_data"].get("failed",      0) for d in all_data)
    avg_coverage  = round(sum(d["report_data"].get("coverage", 0) for d in all_data) / total_sites, 1) if total_sites else 0
    total_bugs    = sum(
        len([c for c in d["test_cases"] if c.get("status") == "failed" and c.get("severity")])
        for d in all_data
    )

    story.append(Paragraph("Overall Summary", section_style))

    overview = [
        ["Sites Tested", "Total Cases", "Passed", "Failed", "Avg Coverage", "Total Bugs"],
        [str(total_sites), str(total_cases), str(total_passed), str(total_failed), f"{avg_coverage}%", str(total_bugs)],
    ]
    ov_table = Table(overview, colWidths=[28*mm]*6)
    ov_table.setStyle(TableStyle([
        ("FONTNAME",   (0,0), (-1,0),  "Helvetica-Bold"),
        ("FONTSIZE",   (0,0), (-1,-1), 8),
        ("BACKGROUND", (0,0), (-1,0),  GRAY_DARK),
        ("TEXTCOLOR",  (0,0), (-1,0),  WHITE),
        ("TEXTCOLOR",  (0,1), (0,1),   VIOLET),
        ("TEXTCOLOR",  (2,1), (2,1),   GREEN),
        ("TEXTCOLOR",  (3,1), (3,1),   RED),
        ("TEXTCOLOR",  (5,1), (5,1),   ORANGE),
        ("FONTNAME",   (0,1), (-1,1),  "Helvetica-Bold"),
        ("FONTSIZE",   (0,1), (-1,1),  14),
        ("ALIGN",      (0,0), (-1,-1), "CENTER"),
        ("ROWPADDING", (0,0), (-1,-1), 7),
        ("BOX",        (0,0), (-1,-1), 0.5, GRAY_LITE),
        ("INNERGRID",  (0,0), (-1,-1), 0.3, GRAY_LITE),
    ]))
    story.append(ov_table)
    story.append(Spacer(1, 6*mm))

    # ── Site Index Table ───────────────────────────────────────────────────────
    story.append(Paragraph("Sites Tested", section_style))
    index_rows = [["#", "Website", "Cases", "Passed", "Failed", "Coverage", "AI Score"]]
    for i, d in enumerate(all_data, 1):
        r = d["report_data"]
        index_rows.append([
            str(i),
            d["website_url"].replace("https://","").replace("http://","")[:35],
            str(r.get("total_cases", 0)),
            str(r.get("passed",      0)),
            str(r.get("failed",      0)),
            f"{r.get('coverage', 0)}%",
            f"{r.get('ai_score', 0)}%",
        ])

    idx_table = Table(index_rows, colWidths=[8*mm, 72*mm, 16*mm, 16*mm, 16*mm, 18*mm, 18*mm])
    idx_style = [
        ("FONTNAME",   (0,0), (-1,0),  "Helvetica-Bold"),
        ("FONTSIZE",   (0,0), (-1,-1), 8),
        ("BACKGROUND", (0,0), (-1,0),  GRAY_DARK),
        ("TEXTCOLOR",  (0,0), (-1,0),  WHITE),
        ("ROWPADDING", (0,0), (-1,-1), 5),
        ("ALIGN",      (0,0), (0,-1),  "CENTER"),
        ("ALIGN",      (2,0), (-1,-1), "CENTER"),
        ("LINEBELOW",  (0,0), (-1,-1), 0.3, GRAY_LITE),
        ("BOX",        (0,0), (-1,-1), 0.5, GRAY_LITE),
    ]
    for i, d in enumerate(all_data, 1):
        failed = d["report_data"].get("failed", 0)
        if failed > 0:
            idx_style.append(("TEXTCOLOR", (4,i), (4,i), RED))
        else:
            idx_style.append(("TEXTCOLOR", (4,i), (4,i), GREEN))
        if i % 2 == 0:
            idx_style.append(("BACKGROUND", (0,i), (-1,i), GRAY_LITE))

    idx_table.setStyle(TableStyle(idx_style))
    story.append(idx_table)
    story.append(Spacer(1, 8*mm))

    # ── Per-Site Detail ────────────────────────────────────────────────────────
    for i, d in enumerate(all_data, 1):
        story.append(HRFlowable(width="100%", thickness=0.5, color=VIOLET))
        story.append(Spacer(1, 3*mm))
        story.append(Paragraph(
            f"Site {i}: {d['website_url']}",
            site_style
        ))
        story.append(Paragraph(
            f"Generated: {d['created_at']}  ·  "
            f"Cases: {d['report_data'].get('total_cases',0)}  ·  "
            f"Coverage: {d['report_data'].get('coverage',0)}%  ·  "
            f"AI Score: {d['report_data'].get('ai_score',0)}%",
            small_style
        ))
        story.append(Spacer(1, 3*mm))

        # Bugs for this site
        bugs = [c for c in d["test_cases"] if c.get("status") == "failed" and c.get("severity")]
        if bugs:
            story.append(Paragraph(f"Bugs ({len(bugs)})", ParagraphStyle(
                "bs", fontSize=9, textColor=RED, fontName="Helvetica-Bold", spaceAfter=3
            )))
            bug_rows = [["Bug Description", "Severity"]]
            for bug in bugs:
                bug_rows.append([
                    bug.get("name","")[:65],
                    bug.get("severity","").upper(),
                ])
            b_table = Table(bug_rows, colWidths=[140*mm, 22*mm])
            b_style = [
                ("FONTNAME",   (0,0), (-1,0),  "Helvetica-Bold"),
                ("FONTSIZE",   (0,0), (-1,-1), 7.5),
                ("BACKGROUND", (0,0), (-1,0),  GRAY_LITE),
                ("ROWPADDING", (0,0), (-1,-1), 4),
                ("ALIGN",      (1,0), (1,-1),  "CENTER"),
                ("LINEBELOW",  (0,0), (-1,-1), 0.3, GRAY_LITE),
                ("BOX",        (0,0), (-1,-1), 0.5, GRAY_LITE),
            ]
            for j, bug in enumerate(bugs, 1):
                sev     = bug.get("severity","minor")
                clr, bg = severity_colors(sev)
                b_style += [
                    ("BACKGROUND", (1,j), (1,j), bg),
                    ("TEXTCOLOR",  (1,j), (1,j), clr),
                    ("FONTNAME",   (1,j), (1,j), "Helvetica-Bold"),
                ]
            b_table.setStyle(TableStyle(b_style))
            story.append(b_table)
        else:
            story.append(Paragraph("✓ No bugs detected for this site.", body_style))

        story.append(Spacer(1, 5*mm))

    # ── Footer ─────────────────────────────────────────────────────────────────
    story.append(HRFlowable(width="100%", thickness=0.5, color=VIOLET))
    story.append(Spacer(1, 3*mm))
    story.append(Paragraph(
        "Generated by TestGenAI · Pratham P Kumar · NNM24MC104 · NMAMIT · MCA 2024-2026",
        small_style
    ))

    doc.build(story)
    buffer.seek(0)
    return buffer.read()