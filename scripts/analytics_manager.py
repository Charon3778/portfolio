import argparse
from pathlib import Path

# Locate the portfolio's root directory
ROOT = Path(__file__).resolve().parent.parent

ANALYTICS_SCRIPT = (
    "  <!-- Vercel Web Analytics -->\n"
    '  <script defer src="/_vercel/insights/script.js"></script>\n'
)


def find_html_files():
    """Find portfolio HTML files, excluding demos."""
    html_files = []

    for file in ROOT.rglob("*.html"):
        relative_path = file.relative_to(ROOT)

        if relative_path.parts[0] == "demos":
            continue

        html_files.append(file)

    return sorted(html_files)


def has_analytics(file):
    """Check whether Vercel Analytics is installed."""
    content = file.read_text(encoding="utf-8")

    return "/_vercel/insights/script.js" in content


def preview_installation(file):
    """Preview analytics installation without modifying files."""
    content = file.read_text(encoding="utf-8")
    relative_path = file.relative_to(ROOT)

    if has_analytics(file):
        print(f"[SKIP] {relative_path}")
        return

    if content.count("</head>") != 1:
        print(f"[WARNING] Check HTML structure: {relative_path}")
        return

    if "connect-src 'none'" in content:
        print(f"[WARNING] Check security policy: {relative_path}")
        return

    print(f"[READY] {relative_path}")


def install_analytics(file):
    """Install Vercel Analytics on an eligible HTML file."""
    relative_path = file.relative_to(ROOT)

    if file.is_symlink() or not file.is_file():
        print(f"[WARNING] Invalid file: {relative_path}")
        return

    content = file.read_text(encoding="utf-8", newline="")

    if has_analytics(file):
        print(f"[SKIP] {relative_path}")
        return

    if content.count("</head>") != 1:
        print(f"[WARNING] Check HTML structure: {relative_path}")
        return

    if "connect-src 'none'" in content:
        print(f"[WARNING] Check security policy: {relative_path}")
        return

    newline = "\r\n" if "\r\n" in content else "\n"
    script = ANALYTICS_SCRIPT.replace("\n", newline)

    updated_content = content.replace(
        "</head>",
        script + "</head>",
        1,
    )

    file.write_text(updated_content, encoding="utf-8", newline="")

    print(f"[INSTALLED] {relative_path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="Manage Vercel Web Analytics installation."
    )

    parser.add_argument(
        "--apply",
        action="store_true",
        help="Install analytics on eligible HTML files.",
    )

    args = parser.parse_args()

    html_files = find_html_files()

    installed = 0
    missing = 0

    print("\nPortfolio Analytics Manager")
    print("---------------------------")

    for file in html_files:
        if has_analytics(file):
            installed += 1
            print(f"[INSTALLED] {file.relative_to(ROOT)}")
        else:
            missing += 1
            print(f"[MISSING] {file.relative_to(ROOT)}")

    print("\nScan Summary")
    print("---------------------------")
    print(f"Total files: {len(html_files)}")
    print(f"Analytics installed: {installed}")
    print(f"Analytics missing: {missing}")

    if args.apply:
        print("\nInstalling Analytics")
    else:
        print("\nInstallation Preview")

    print("---------------------------")

    for file in html_files:
        if args.apply:
            install_analytics(file)
        else:
            preview_installation(file)
