import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './scroll-motion.css';
import './globals.css';
import '@/components/common/MouseSpotlight.css';
import Script from 'next/script';
import { Toaster } from 'sonner';
import Navbar from '@/components/layout/Navbar';
// import Footer from '@/components/layout/Footer';
import ScrollMotionObserver from '@/components/shared/ScrollMotionObserver';
import MouseSpotlight from '@/components/common/MouseSpotlight';
export const metadata = {
  title: 'CareerCounselor — College Admissions, Exams & Cutoff Portal',
  description:
    'Discover top universities, compare placements and fees, predict cutoff & scholarship eligibility, and book free admission counseling.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="d-flex flex-column min-vh-100">
        <ScrollMotionObserver />
        <Navbar />
        <main className="flex-grow-1">
          <MouseSpotlight
            glow="rgba(59, 130, 246, 0.14)"
            className="h-100"
            style={{ zIndex: 999 }}
          >
            {children}
            <Toaster position="top-right" richColors closeButton />
          </MouseSpotlight>
        </main>
        {/* <Footer /> */}
        <Script
          src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}