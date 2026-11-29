import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './scroll-motion.css';
import './globals.css';
import Script from 'next/script';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ScrollMotionObserver from '@/components/shared/ScrollMotionObserver';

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
        <main className="flex-grow-1">{children}</main>
        <Footer />
        <Script
          src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}