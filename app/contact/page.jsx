import ContactFormSection from '@/components/contact-page/ContactFormSection';

export const metadata = {
  title: 'Contact Us | CareerCounselor',
  description: 'Get in touch with CareerCounselor for admissions, entrance exams, and counseling support.',
};

export default function ContactPage() {
  return (
    <main>
      <ContactFormSection nodePath="contacts" />
    </main>
  );
}