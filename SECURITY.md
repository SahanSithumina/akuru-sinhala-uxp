# Reporting a security issue

Please contact [M. Sahan Sithumina privately on LinkedIn](https://www.linkedin.com/in/sahan-sithumina-6202903a8/) about a suspected vulnerability. Include the Akuru, Windows and Photoshop versions, the affected action and a minimal description of the impact. Use fictional examples and omit confidential artwork, passwords, keys and personal information.

Please keep sensitive details out of public issues while a fix is being prepared. Reports should target the latest Windows release.

## Verify a download

Use the [official releases](https://github.com/SahanSithumina/akuru-sinhala-uxp/releases). In PowerShell, run `Get-FileHash .\Akuru-Setup.exe -Algorithm SHA256` and compare the full value with the matching line in that release’s `SHA256SUMS.txt`. Stop if they differ.

The CEP package uses a self-signed certificate. The Windows installer has no Authenticode publisher signature. The checksum helps detect changed files when you trust the source of the published checksums.
