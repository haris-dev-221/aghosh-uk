'use client';

export function DonationsExportButton() {
  return (
    <div style={{ marginBottom: 16 }}>
      <a className="btn btn--style-primary" href="/api/admin/donations/export">
        Export donations CSV
      </a>
    </div>
  );
}
