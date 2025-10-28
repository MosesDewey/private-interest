export const metadata = {
  title: "Private Interest Calculator",
  description: "FHEVM Private Interest DApp - Secure Encrypted Computation",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body style={{ margin: 0, padding: 0, fontFamily: "'Inter', sans-serif", backgroundColor: '#ffffff' }}>{children}</body>
    </html>
  );
}
