import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import OrderNotification from "@/components/ui/OrderNotification";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="flex-1 bg-gray-50 min-h-screen">{children}</main>
      <Footer />
      <OrderNotification />
    </>
  );
}
