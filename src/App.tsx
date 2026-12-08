import { useEffect, useState } from 'react';
import { CustomBakeryCursor } from './components/CustomBakeryCursor';
import { CustomerReviewsSection } from './components/CustomerReviewsSection';
import { DefinitionAndCraft } from './components/DefinitionAndCraft';
import { FlavorWallSection } from './components/FlavorWallSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OrderBagDrawer } from './components/OrderBagDrawer';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductModal } from './components/ProductModal';
import { TopasCurtain } from './components/TopasCurtain';
import { ValuesAndSchedule } from './components/ValuesAndSchedule';
import { BAKERY_PRODUCTS, BakeryProduct, WeightOption } from './data/products';
import {
  BagItem,
  ConfirmedOrder,
  addItemToBag,
  updateBagItemQuantity,
} from './utils/orderMath';

const BAG_STORAGE_KEY = 'rj19_bakes_bag_v1';
const ORDER_STORAGE_KEY = 'rj19_bakes_last_order_v1';

export default function App() {
  const [bag, setBag] = useState<BagItem[]>(() => {
    try {
      const raw = localStorage.getItem(BAG_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as BagItem[]) : [];
    } catch {
      return [];
    }
  });

  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(() => {
    try {
      const raw = localStorage.getItem(ORDER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ConfirmedOrder) : null;
    } catch {
      return null;
    }
  });

  const [selectedProduct, setSelectedProduct] = useState<BakeryProduct | null>(null);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage errors
    }
  }, [bag]);

  useEffect(() => {
    try {
      if (confirmedOrder) {
        localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(confirmedOrder));
      } else {
        localStorage.removeItem(ORDER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [confirmedOrder]);

  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToBag = (
    product: BakeryProduct,
    weight: WeightOption,
    dietary: 'Eggless' | 'Classic',
    inscription: string,
    quantity: number
  ) => {
    setConfirmedOrder(null);
    setBag((prev) => addItemToBag(prev, product, weight, dietary, inscription, quantity));
    setIsBagOpen(true);
  };

  const handleQuickAdd = (product: BakeryProduct) => {
    setConfirmedOrder(null);
    setBag((prev) =>
      addItemToBag(
        prev,
        product,
        product.defaultWeight,
        product.isEgglessDefault ? 'Eggless' : 'Classic',
        '',
        1
      )
    );
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((current) => (current === product.id ? null : current));
    }, 1600);
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setBag((prev) => updateBagItemQuantity(prev, key, delta));
  };

  const handleRemoveItem = (key: string) => {
    setBag((prev) => prev.filter((item) => item.key !== key));
  };

  const handleSelectCakeById = (productId: string) => {
    const found = BAKERY_PRODUCTS.find((p) => p.id === productId);
    if (found) setSelectedProduct(found);
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[#EDEAE0] text-[#60150D]">
      <CustomBakeryCursor />
      <TopasCurtain />

      <Header bagCount={bagCount} onOpenBag={() => setIsBagOpen(true)} />

      <main className="flex-1">
        <HeroSection
          products={BAKERY_PRODUCTS}
          onSelectProduct={(product) => setSelectedProduct(product)}
          onOrderSignature={() => setSelectedProduct(BAKERY_PRODUCTS[1])}
        />

        <DefinitionAndCraft onSelectCakeById={handleSelectCakeById} />

        <ProductCatalog
          products={BAKERY_PRODUCTS}
          onSelectProduct={(product) => setSelectedProduct(product)}
          onQuickAdd={handleQuickAdd}
          recentlyAddedId={recentlyAddedId}
        />

        <FlavorWallSection
          products={BAKERY_PRODUCTS}
          onSelectProduct={(product) => setSelectedProduct(product)}
        />

        <CustomerReviewsSection />

        <ValuesAndSchedule onOpenBag={() => setIsBagOpen(true)} />
      </main>

      <Footer onOpenBag={() => setIsBagOpen(true)} />

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
      />

      <OrderBagDrawer
        isOpen={isBagOpen}
        onClose={() => setIsBagOpen(false)}
        bag={bag}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setBag([])}
        confirmedOrder={confirmedOrder}
        onConfirmOrder={(order) => setConfirmedOrder(order)}
        onResetConfirmedOrder={() => setConfirmedOrder(null)}
      />
    </div>
  );
}
