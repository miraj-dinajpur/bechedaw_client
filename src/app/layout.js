import "./globals.css";
import { Toaster } from "sonner";
import ThemeProvider from "@/app/components/ThemeProvider";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import Chatbot from "@/app/components/chatbot/Chatbot";

export const metadata = { title: "Bechedaw.com — Community Buy & Sell Marketplace", description: "Buy and sell pre-owned goods in your community. Verified sellers, moderated listings, secure payments." };

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700;800&display=swap" rel="stylesheet" />
        <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('bechedaw-theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}" }} />
      </head>
      <body>
        <ThemeProvider>
          <Navbar />
          <main className="min-h-[70vh]">{children}</main>
          <Footer />
          <Chatbot />
          <Toaster richColors position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  );
}
