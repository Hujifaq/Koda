import { SiteNav } from "../components/SiteNav";
import { Footer } from "../components/Footer";
import { FAQGallery } from "../components/FAQGallery";

export default function FAQPage() {
    return (
        <div className="bg-[#fcfbf7] text-black">
            <SiteNav bg="#fcfbf7" />
            <main className="min-h-screen pt-20">
                <FAQGallery />
            </main>
            <Footer />
        </div>
    );
}
