import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import BusinessRegisterSection from "./BusinessRegisterSection";

export default function BusinessRegister() {
    return (
        <>
            <Navbar />

            <main>
                <BusinessRegisterSection />
            </main>

            <Footer />
        </>
    );
}