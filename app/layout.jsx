import "./globals.css";

export const metadata = {
  title: "Happy Kamper — QA Dashboard",
  description: "Read-only view of QA-Agent runs. The agent runs in the CLI; this displays its output.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="wrap">{children}</div>
      </body>
    </html>
  );
}
