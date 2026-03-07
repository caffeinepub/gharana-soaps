import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertTriangle,
  CheckCircle,
  Heart,
  Leaf,
  Minus,
  Plus,
  Recycle,
  ShoppingCart,
  Star,
  Truck,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Category, Product } from "./backend.d";
import ChatWidget from "./components/ChatWidget";
import { useProducts } from "./hooks/useQueries";

// Product image mapping
const PRODUCT_IMAGES: Record<string, string> = {
  "Rose Garden": "/assets/generated/soap-rose.dim_400x400.jpg",
  "Haldi Chandan": "/assets/generated/soap-haldi.dim_400x400.jpg",
  "Neem Aloe": "/assets/generated/soap-neem.dim_400x400.jpg",
  "Milk & Honey": "/assets/generated/soap-milk-honey.dim_400x400.jpg",
  "Gharana Face Wash": "/assets/generated/soap-facewash.dim_400x400.jpg",
  "Gharana Serum": "/assets/generated/soap-serum.dim_400x400.jpg",
};

const CATEGORY_COLORS: Record<string, string> = {
  herbal: "bg-emerald-100 text-emerald-800 border-emerald-200",
  moisturizing: "bg-amber-100 text-amber-800 border-amber-200",
  luxury: "bg-purple-100 text-purple-800 border-purple-200",
  skincare: "bg-rose-100 text-rose-800 border-rose-200",
};

const CATEGORY_LABELS: Record<string, string> = {
  herbal: "🌿 Herbal",
  moisturizing: "💧 Moisturizing",
  luxury: "✨ Luxury",
  skincare: "🌸 Skincare",
};

// Fallback products for when backend isn't loaded yet
const FALLBACK_PRODUCTS: Product[] = [
  {
    name: "Rose Garden",
    description:
      "Delicate rose petal extract with glycerin for silky smooth skin. A timeless floral blend cherished for generations.",
    category: "luxury" as unknown as Category,
    rating: BigInt(5),
    priceINR: BigInt(299),
  },
  {
    name: "Haldi Chandan",
    description:
      "Ancient Ayurvedic blend of turmeric and sandalwood for radiant, glowing skin. Trusted by Indian families.",
    category: "herbal" as unknown as Category,
    rating: BigInt(5),
    priceINR: BigInt(299),
  },
  {
    name: "Neem Aloe",
    description:
      "Purifying neem leaf extract combined with cooling aloe vera for clear, healthy skin. Nature's best defense.",
    category: "herbal" as unknown as Category,
    rating: BigInt(5),
    priceINR: BigInt(299),
  },
  {
    name: "Milk & Honey",
    description:
      "Deeply moisturizing milk proteins with raw honey for ultra-nourished, supple skin. Pure luxury at home.",
    category: "moisturizing" as unknown as Category,
    rating: BigInt(5),
    priceINR: BigInt(299),
  },
  {
    name: "Gharana Face Wash",
    description:
      "Deep-cleansing Ayurvedic face wash with neem, aloe vera and tulsi. Gently removes impurities while keeping your skin fresh and balanced.",
    category: "herbal" as unknown as Category,
    rating: BigInt(5),
    priceINR: BigInt(299),
  },
  {
    name: "Gharana Serum",
    description:
      "Brightening vitamin C serum with pure haldi (turmeric) extract and saffron. Visibly reduces dark spots and gives a natural glow.",
    category: "luxury" as unknown as Category,
    rating: BigInt(5),
    priceINR: BigInt(299),
  },
];

interface CartItem {
  product: Product;
  qty: number;
}

function FiveStars() {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className="w-4 h-4 fill-current"
          style={{ color: "#D4AF37" }}
        />
      ))}
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div
      data-ocid="products.loading_state"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          className="rounded-2xl overflow-hidden bg-card border border-border shadow-card"
        >
          <Skeleton className="h-56 w-full skeleton-animate" />
          <div className="p-5 space-y-3">
            <Skeleton className="h-4 w-2/3 skeleton-animate" />
            <Skeleton className="h-3 w-full skeleton-animate" />
            <Skeleton className="h-3 w-4/5 skeleton-animate" />
            <Skeleton className="h-8 w-full skeleton-animate mt-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ProductCard({
  product,
  index,
  onAddToCart,
}: {
  product: Product;
  index: number;
  onAddToCart: (product: Product) => void;
}) {
  const imgSrc =
    PRODUCT_IMAGES[product.name] ||
    "/assets/generated/soap-milk-honey.dim_400x400.jpg";
  const price = Number(product.priceINR);
  const categoryKey = String(product.category).toLowerCase();
  const categoryLabel = CATEGORY_LABELS[categoryKey] || categoryKey;
  const categoryColor =
    CATEGORY_COLORS[categoryKey] ||
    "bg-orange-100 text-orange-800 border-orange-200";

  const ocid = `products.item.${index + 1}` as string;

  return (
    <motion.div
      data-ocid={ocid}
      className="card-lift rounded-2xl overflow-hidden bg-card border border-border shadow-card flex flex-col"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: (index % 3) * 0.1 }}
    >
      {/* Product Image */}
      <div className="relative overflow-hidden h-56 bg-muted">
        <img
          src={imgSrc}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
        />
        {/* Category */}
        <div className="absolute top-3 left-3">
          <span
            className={`text-xs font-medium px-2 py-1 rounded-full border ${categoryColor}`}
          >
            {categoryLabel}
          </span>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-5 flex flex-col flex-1">
        {/* Stars */}
        <div className="flex items-center gap-2 mb-2">
          <FiveStars />
          <span className="text-xs text-muted-foreground">
            (5.0) • 128 reviews
          </span>
        </div>

        <h3 className="font-display text-lg font-bold text-foreground mb-1">
          {product.name}
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed mb-4 flex-1">
          {product.description}
        </p>

        {/* Price */}
        <div className="flex items-baseline gap-2 mb-4">
          <span className="font-display text-2xl font-bold text-terracotta">
            ₹{price}
          </span>
        </div>

        <Button
          className="w-full font-semibold rounded-xl transition-all"
          style={{
            backgroundColor: "oklch(0.55 0.14 42)",
            color: "oklch(0.975 0.015 75)",
          }}
          onClick={() => onAddToCart(product)}
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          Add to Cart
        </Button>
      </div>
    </motion.div>
  );
}

// ===== CHECKOUT DIALOG =====
function CheckoutDialog({
  open,
  onOpenChange,
  totalAmount,
  onOrderPlaced,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  totalAmount: number;
  onOrderPlaced: () => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [orderPlaced, setOrderPlaced] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = "Full name is required";
    if (!phone.trim()) newErrors.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(phone.replace(/\s/g, "")))
      newErrors.phone = "Enter a valid 10-digit phone number";
    if (!address.trim()) newErrors.address = "Delivery address is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setOrderPlaced(true);
    setTimeout(() => {
      setOrderPlaced(false);
      setName("");
      setPhone("");
      setAddress("");
      setErrors({});
      onOrderPlaced();
      onOpenChange(false);
    }, 2500);
  };

  const handleClose = (v: boolean) => {
    if (!v) {
      setOrderPlaced(false);
      setErrors({});
    }
    onOpenChange(v);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        data-ocid="checkout.dialog"
        className="max-w-md max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle
            className="font-display text-xl font-bold"
            style={{ color: "oklch(0.22 0.05 50)" }}
          >
            Complete Your Order
          </DialogTitle>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {orderPlaced ? (
            <motion.div
              data-ocid="checkout.success_state"
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-10 text-center gap-4"
            >
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center"
                style={{ backgroundColor: "oklch(0.92 0.08 150)" }}
              >
                <CheckCircle
                  className="w-10 h-10"
                  style={{ color: "oklch(0.45 0.15 150)" }}
                />
              </div>
              <h3
                className="font-display text-xl font-bold"
                style={{ color: "oklch(0.22 0.05 50)" }}
              >
                Order Placed!
              </h3>
              <p className="text-muted-foreground text-sm">
                We will call you to confirm your order.
              </p>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleSubmit}
              className="space-y-5 pt-2"
            >
              {/* Full Name */}
              <div className="space-y-1.5">
                <Label htmlFor="checkout-name" className="font-medium text-sm">
                  Full Name *
                </Label>
                <Input
                  data-ocid="checkout.name_input"
                  id="checkout-name"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={errors.name ? "border-destructive" : ""}
                  autoComplete="name"
                />
                {errors.name && (
                  <p className="text-xs text-destructive">{errors.name}</p>
                )}
              </div>

              {/* Phone Number */}
              <div className="space-y-1.5">
                <Label htmlFor="checkout-phone" className="font-medium text-sm">
                  Phone Number *
                </Label>
                <Input
                  data-ocid="checkout.phone_input"
                  id="checkout-phone"
                  placeholder="10-digit mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={errors.phone ? "border-destructive" : ""}
                  autoComplete="tel"
                  type="tel"
                  inputMode="numeric"
                />
                {errors.phone && (
                  <p className="text-xs text-destructive">{errors.phone}</p>
                )}
              </div>

              {/* Delivery Address */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="checkout-address"
                  className="font-medium text-sm"
                >
                  Delivery Address *
                </Label>
                <Textarea
                  data-ocid="checkout.address_textarea"
                  id="checkout-address"
                  placeholder="House/flat no., Street, City, State, Pincode"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={3}
                  className={errors.address ? "border-destructive" : ""}
                  autoComplete="street-address"
                />
                {errors.address && (
                  <p className="text-xs text-destructive">{errors.address}</p>
                )}
              </div>

              <Separator />

              {/* Payment Method */}
              <div className="space-y-2">
                <Label className="font-medium text-sm">Payment Method</Label>
                <div
                  className="flex items-center gap-3 p-4 rounded-xl border-2"
                  style={{
                    borderColor: "oklch(0.78 0.14 65)",
                    backgroundColor: "oklch(0.97 0.02 80)",
                  }}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: "oklch(0.55 0.14 42)" }}
                  >
                    <Truck className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p
                      className="font-semibold text-sm"
                      style={{ color: "oklch(0.22 0.05 50)" }}
                    >
                      Cash on Delivery
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Pay when your order arrives at your door
                    </p>
                  </div>
                  <Badge
                    className="text-xs font-bold"
                    style={{
                      backgroundColor: "oklch(0.92 0.08 150)",
                      color: "oklch(0.35 0.12 150)",
                    }}
                  >
                    ✓ Only Option
                  </Badge>
                </div>
                {/* Online Payment Coming Soon */}
                <div
                  className="flex items-center gap-3 p-3 rounded-xl border border-dashed"
                  style={{
                    borderColor: "oklch(0.70 0.10 260)",
                    backgroundColor: "oklch(0.96 0.02 260)",
                  }}
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-base"
                    style={{ backgroundColor: "oklch(0.88 0.06 260)" }}
                  >
                    💳
                  </div>
                  <div className="flex-1">
                    <p
                      className="font-semibold text-xs"
                      style={{ color: "oklch(0.38 0.10 260)" }}
                    >
                      Online Payment
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: "oklch(0.52 0.08 260)" }}
                    >
                      UPI, Cards & more — coming soon!
                    </p>
                  </div>
                  <span
                    className="text-xs font-bold px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: "oklch(0.80 0.10 260)",
                      color: "oklch(0.28 0.10 260)",
                    }}
                  >
                    Coming Soon
                  </span>
                </div>
              </div>

              {/* Order Total */}
              <div
                className="flex justify-between items-center p-3 rounded-lg"
                style={{ backgroundColor: "oklch(0.96 0.01 72)" }}
              >
                <span className="font-medium text-sm">Order Total</span>
                <span
                  className="font-display text-lg font-bold"
                  style={{ color: "oklch(0.55 0.14 42)" }}
                >
                  ₹{totalAmount}
                </span>
              </div>

              {/* No Return Policy Warning */}
              <div
                className="flex gap-3 p-4 rounded-xl border"
                style={{
                  backgroundColor: "oklch(0.97 0.02 25)",
                  borderColor: "oklch(0.75 0.12 30)",
                }}
              >
                <AlertTriangle
                  className="w-5 h-5 flex-shrink-0 mt-0.5"
                  style={{ color: "oklch(0.55 0.15 30)" }}
                />
                <div>
                  <p
                    className="font-bold text-sm mb-1"
                    style={{ color: "oklch(0.45 0.14 30)" }}
                  >
                    No Return Policy
                  </p>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: "oklch(0.50 0.10 30)" }}
                  >
                    All sales are final. We do not accept returns or exchanges
                    once an order is placed.
                  </p>
                </div>
              </div>

              <Button
                data-ocid="checkout.submit_button"
                type="submit"
                className="w-full font-bold text-base py-3 rounded-xl"
                style={{
                  backgroundColor: "oklch(0.55 0.14 42)",
                  color: "oklch(0.975 0.015 75)",
                }}
              >
                Place Order — ₹{totalAmount}
              </Button>
            </motion.form>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}

// ===== CART DRAWER =====
function CartDrawer({
  open,
  onOpenChange,
  cartItems,
  onUpdateQty,
  onRemove,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  cartItems: CartItem[];
  onUpdateQty: (productName: string, qty: number) => void;
  onRemove: (productName: string) => void;
}) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const subtotal = cartItems.reduce((sum, item) => {
    const price = Number(item.product.priceINR);
    return sum + price * item.qty;
  }, 0);

  const handleOrderPlaced = () => {
    // Clear cart handled in parent; close drawer
    onOpenChange(false);
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          data-ocid="cart.drawer"
          side="right"
          className="w-full sm:max-w-md flex flex-col p-0"
        >
          <SheetHeader className="px-6 py-4 border-b border-border">
            <SheetTitle
              className="font-display text-xl font-bold flex items-center gap-2"
              style={{ color: "oklch(0.22 0.05 50)" }}
            >
              <ShoppingCart
                className="w-5 h-5"
                style={{ color: "oklch(0.55 0.14 42)" }}
              />
              Your Cart
              {cartItems.length > 0 && (
                <Badge
                  className="ml-1 text-xs"
                  style={{
                    backgroundColor: "oklch(0.55 0.14 42)",
                    color: "white",
                  }}
                >
                  {cartItems.reduce((s, i) => s + i.qty, 0)}
                </Badge>
              )}
            </SheetTitle>
          </SheetHeader>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {cartItems.length === 0 ? (
              <div
                data-ocid="cart.empty_state"
                className="flex flex-col items-center justify-center h-full py-16 text-center gap-4"
              >
                <ShoppingCart className="w-12 h-12 text-muted-foreground opacity-30" />
                <p className="text-muted-foreground">Your cart is empty</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenChange(false)}
                >
                  Continue Shopping
                </Button>
              </div>
            ) : (
              cartItems.map((item) => {
                const price = Number(item.product.priceINR);
                const imgSrc =
                  PRODUCT_IMAGES[item.product.name] ||
                  "/assets/generated/soap-milk-honey.dim_400x400.jpg";

                return (
                  <div
                    key={item.product.name}
                    className="flex gap-3 p-3 rounded-xl border border-border bg-card"
                  >
                    <img
                      src={imgSrc}
                      alt={item.product.name}
                      className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className="font-semibold text-sm truncate"
                        style={{ color: "oklch(0.22 0.05 50)" }}
                      >
                        {item.product.name}
                      </p>
                      <div className="flex items-baseline gap-1 mt-0.5">
                        <span
                          className="font-bold text-sm"
                          style={{ color: "oklch(0.55 0.14 42)" }}
                        >
                          ₹{price}
                        </span>
                      </div>
                      {/* Qty controls */}
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQty(item.product.name, item.qty - 1)
                          }
                          className="w-6 h-6 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-sm font-medium w-5 text-center">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQty(item.product.name, item.qty + 1)
                          }
                          className="w-6 h-6 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-col items-end justify-between">
                      <button
                        type="button"
                        onClick={() => onRemove(item.product.name)}
                        className="p-1 hover:bg-muted rounded-full transition-colors"
                        aria-label={`Remove ${item.product.name}`}
                      >
                        <X className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                      <span
                        className="font-bold text-sm"
                        style={{ color: "oklch(0.22 0.05 50)" }}
                      >
                        ₹{price * item.qty}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          {cartItems.length > 0 && (
            <div className="px-6 py-4 border-t border-border space-y-3">
              {/* Cash on delivery note */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Truck
                    className="w-3.5 h-3.5"
                    style={{ color: "oklch(0.55 0.14 42)" }}
                  />
                  <span>Cash on Delivery only</span>
                </div>
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1"
                  style={{
                    backgroundColor: "oklch(0.92 0.04 260)",
                    color: "oklch(0.40 0.10 260)",
                  }}
                >
                  💳 Online payment coming soon
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="font-medium text-sm">Subtotal</span>
                <span
                  className="font-display text-xl font-bold"
                  style={{ color: "oklch(0.55 0.14 42)" }}
                >
                  ₹{subtotal}
                </span>
              </div>

              <Button
                data-ocid="cart.checkout_button"
                className="w-full font-bold text-base py-3 rounded-xl"
                style={{
                  backgroundColor: "oklch(0.55 0.14 42)",
                  color: "oklch(0.975 0.015 75)",
                }}
                onClick={() => setCheckoutOpen(true)}
              >
                Checkout →
              </Button>
              <Button
                variant="ghost"
                className="w-full text-sm"
                onClick={() => onOpenChange(false)}
              >
                Continue Shopping
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <CheckoutDialog
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        totalAmount={subtotal}
        onOrderPlaced={handleOrderPlaced}
      />
    </>
  );
}

// ===== CELEBRITY AMBASSADOR AD SECTION =====
function CelebrityAdSection() {
  return (
    <section
      data-ocid="celebrity_ad.section"
      className="relative overflow-hidden py-16 md:py-24"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.18 0.05 50) 0%, oklch(0.28 0.08 42) 30%, oklch(0.38 0.11 48) 60%, oklch(0.22 0.06 52) 100%)",
      }}
    >
      {/* Decorative mandala patterns */}
      <div
        className="absolute top-0 right-0 w-80 h-80 opacity-5 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, oklch(0.78 0.14 65) 0%, transparent 70%)",
          borderRadius: "50%",
          transform: "translate(30%, -30%)",
        }}
      />
      <div
        className="absolute bottom-0 left-0 w-64 h-64 opacity-5 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, oklch(0.78 0.14 65) 0%, transparent 70%)",
          borderRadius: "50%",
          transform: "translate(-30%, 30%)",
        }}
      />

      {/* Top gold border */}
      <div
        className="absolute top-0 left-0 right-0 h-1"
        style={{
          background:
            "linear-gradient(90deg, oklch(0.78 0.14 65), oklch(0.65 0.18 55), oklch(0.78 0.14 65))",
        }}
      />
      {/* Bottom gold border */}
      <div
        className="absolute bottom-0 left-0 right-0 h-1"
        style={{
          background:
            "linear-gradient(90deg, oklch(0.78 0.14 65), oklch(0.65 0.18 55), oklch(0.78 0.14 65))",
        }}
      />

      <div className="container mx-auto px-4 relative z-10">
        <div className="flex flex-col md:flex-row items-center gap-10 md:gap-16 max-w-5xl mx-auto">
          {/* Celebrity Image */}
          <motion.div
            className="flex-shrink-0 flex flex-col items-center"
            initial={{ opacity: 0, x: -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div
              className="relative w-64 h-64 md:w-80 md:h-80 rounded-full overflow-hidden"
              style={{
                border: "4px solid oklch(0.78 0.14 65)",
                boxShadow:
                  "0 0 0 8px oklch(0.78 0.14 65 / 0.15), 0 20px 60px oklch(0 0 0 / 0.4)",
              }}
            >
              <img
                src="/assets/generated/celebrity-ad-banner.dim_800x500.jpg"
                alt="Pankaj Tripathi — Brand Ambassador, Gharana Soaps"
                className="w-full h-full object-cover object-center"
              />
              {/* Warm glow overlay */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "radial-gradient(ellipse at bottom, oklch(0.55 0.14 42 / 0.25) 0%, transparent 60%)",
                }}
              />
            </div>

            {/* Gold ring decoration */}
            <div
              className="mt-4 w-16 h-0.5 rounded-full"
              style={{ backgroundColor: "oklch(0.78 0.14 65)" }}
            />
          </motion.div>

          {/* Ad Copy */}
          <motion.div
            className="flex-1 text-center md:text-left"
            initial={{ opacity: 0, x: 60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.15 }}
          >
            {/* Badge */}
            <motion.div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-5"
              style={{
                backgroundColor: "oklch(0.78 0.14 65 / 0.15)",
                border: "1px solid oklch(0.78 0.14 65 / 0.4)",
                color: "oklch(0.78 0.14 65)",
              }}
              initial={{ opacity: 0, y: -10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: "oklch(0.78 0.14 65)" }}
              />
              Brand Ambassador
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: "oklch(0.78 0.14 65)" }}
              />
            </motion.div>

            {/* Hindi Quote */}
            <motion.h2
              className="font-display text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-3"
              style={{ color: "oklch(0.975 0.015 75)" }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              घर जैसी शुद्धता,
              <br />
              <span style={{ color: "oklch(0.78 0.14 65)" }}>हर रोज़</span>
            </motion.h2>

            {/* English Translation */}
            <motion.p
              className="text-base md:text-lg font-medium italic mb-5"
              style={{ color: "oklch(0.78 0.10 65)" }}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              "Purity like home, every day."
            </motion.p>

            {/* Separator */}
            <div
              className="w-16 h-0.5 rounded-full mb-5 mx-auto md:mx-0"
              style={{ backgroundColor: "oklch(0.78 0.14 65 / 0.5)" }}
            />

            {/* Description */}
            <motion.p
              className="text-sm md:text-base leading-relaxed mb-6 max-w-lg"
              style={{ color: "oklch(0.82 0.04 65)" }}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.55 }}
            >
              Pankaj Tripathi, beloved by millions, trusts Gharana Soaps for his
              family. Pure, natural, and made with the same love you give your
              home.
            </motion.p>

            {/* Name Badge */}
            <motion.div
              className="flex items-center gap-3 mb-8 justify-center md:justify-start"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.65 }}
            >
              <div
                className="w-8 h-0.5"
                style={{ backgroundColor: "oklch(0.78 0.14 65)" }}
              />
              <p
                className="text-xs md:text-sm font-semibold tracking-wide"
                style={{ color: "oklch(0.78 0.14 65)" }}
              >
                — Pankaj Tripathi, Brand Ambassador, Gharana Soaps™
              </p>
            </motion.div>

            {/* CTA Button */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.75 }}
            >
              <Button
                data-ocid="celebrity_ad.primary_button"
                size="lg"
                className="px-10 py-4 text-base font-bold rounded-full transition-all hover:-translate-y-1"
                style={{
                  backgroundColor: "oklch(0.78 0.14 65)",
                  color: "oklch(0.18 0.05 50)",
                  boxShadow: "0 8px 32px oklch(0.78 0.14 65 / 0.35)",
                }}
                onClick={() =>
                  document
                    .getElementById("products")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Shop Now ✨
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ===== MAIN APP =====
export default function App() {
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const { data: products, isLoading } = useProducts();

  const displayProducts =
    products && products.length > 0 ? products : FALLBACK_PRODUCTS;

  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0);

  const handleAddToCart = (product: Product) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.product.name === product.name);
      if (existing) {
        return prev.map((i) =>
          i.product.name === product.name ? { ...i, qty: i.qty + 1 } : i,
        );
      }
      return [...prev, { product, qty: 1 }];
    });
    setCartOpen(true);
  };

  const handleUpdateQty = (productName: string, qty: number) => {
    if (qty <= 0) {
      setCartItems((prev) =>
        prev.filter((i) => i.product.name !== productName),
      );
    } else {
      setCartItems((prev) =>
        prev.map((i) => (i.product.name === productName ? { ...i, qty } : i)),
      );
    }
  };

  const handleRemove = (productName: string) => {
    setCartItems((prev) => prev.filter((i) => i.product.name !== productName));
  };

  return (
    <div className="min-h-screen bg-background mandala-bg">
      {/* ===== ANNOUNCEMENT BANNER ===== */}
      <AnimatePresence>
        {announcementVisible && (
          <motion.div
            initial={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div
              className="relative py-3 px-4 text-center text-white font-semibold text-sm"
              style={{
                background: "oklch(0.38 0.09 55)",
              }}
            >
              <span className="text-base">
                New products available now — check out our latest collection!
              </span>
              <button
                type="button"
                data-ocid="announcement.close_button"
                onClick={() => setAnnouncementVisible(false)}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-white/20 rounded-full transition-colors"
                aria-label="Close announcement"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== NAVBAR ===== */}
      <nav
        className="sticky top-0 z-50 border-b border-border"
        style={{ backgroundColor: "oklch(0.38 0.09 55)" }}
      >
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full overflow-hidden bg-cream border-2 flex items-center justify-center"
              style={{ borderColor: "oklch(0.78 0.14 65)" }}
            >
              <img
                src="/assets/generated/gharana-logo-transparent.dim_400x400.png"
                alt="Gharana Soaps Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span
                className="font-display text-xl font-bold text-cream-DEFAULT"
                style={{ color: "oklch(0.975 0.015 75)" }}
              >
                Gharana Soaps<sup className="text-xs font-normal ml-0.5">™</sup>
              </span>
              <div className="flex items-center gap-1 mt-0.5">
                <span
                  className="text-xs"
                  style={{ color: "oklch(0.85 0.12 120)" }}
                >
                  ♻️ Eco Friendly
                </span>
              </div>
            </div>
          </div>

          {/* Nav Links - Desktop */}
          <div className="hidden md:flex items-center gap-8">
            {[
              { label: "Home", href: "#home", ocid: "nav.home_link" },
              {
                label: "Products",
                href: "#products",
                ocid: "nav.products_link",
              },
              { label: "About", href: "#about", ocid: "nav.about_link" },
              {
                label: "Contact",
                href: "#contact",
                ocid: "nav.contact_link",
              },
            ].map((link) => (
              <a
                key={link.label}
                data-ocid={link.ocid}
                href={link.href}
                className="text-sm font-medium transition-colors hover:opacity-80"
                style={{ color: "oklch(0.9 0.02 72)" }}
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Cart button */}
          <button
            type="button"
            data-ocid="cart.open_button"
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all hover:opacity-90"
            style={{
              backgroundColor: "oklch(0.78 0.14 65)",
              color: "oklch(0.22 0.05 50)",
            }}
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && (
              <span
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{ backgroundColor: "oklch(0.50 0.20 25)" }}
              >
                {cartCount > 9 ? "9+" : cartCount}
              </span>
            )}
          </button>
        </div>

        {/* Mobile nav */}
        <div className="md:hidden flex gap-4 px-4 pb-3 overflow-x-auto">
          {[
            { label: "Home", href: "#home", ocid: "nav.home_link" },
            { label: "Products", href: "#products", ocid: "nav.products_link" },
            { label: "About", href: "#about", ocid: "nav.about_link" },
          ].map((link) => (
            <a
              key={link.label}
              data-ocid={link.ocid}
              href={link.href}
              className="text-sm font-medium whitespace-nowrap transition-colors"
              style={{ color: "oklch(0.9 0.02 72)" }}
            >
              {link.label}
            </a>
          ))}
        </div>
      </nav>

      {/* ===== HERO SECTION ===== */}
      <section
        id="home"
        className="relative overflow-hidden py-20 md:py-32"
        style={{
          background:
            "radial-gradient(ellipse at 30% 50%, oklch(0.55 0.14 42 / 0.12) 0%, transparent 60%), radial-gradient(ellipse at 70% 30%, oklch(0.78 0.14 65 / 0.10) 0%, transparent 50%), oklch(0.975 0.015 75)",
        }}
      >
        {/* Decorative top border */}
        <div className="absolute top-0 left-0 right-0 h-1 holi-gradient" />

        {/* Decorative circles */}
        <div
          className="absolute -top-24 -right-24 w-64 h-64 rounded-full opacity-10"
          style={{ backgroundColor: "oklch(0.55 0.14 42)" }}
        />
        <div
          className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full opacity-10"
          style={{ backgroundColor: "oklch(0.78 0.14 65)" }}
        />

        <div className="container mx-auto px-4 text-center relative z-10">
          {/* Logo Hero */}
          <motion.div
            className="flex justify-center mb-8"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div
              className="w-36 h-36 md:w-48 md:h-48 rounded-full overflow-hidden border-4 shadow-warm animate-float"
              style={{
                borderColor: "oklch(0.78 0.14 65)",
                backgroundColor: "oklch(0.99 0.008 80)",
              }}
            >
              <img
                src="/assets/generated/gharana-logo-transparent.dim_400x400.png"
                alt="Gharana Soaps"
                className="w-full h-full object-contain p-2"
              />
            </div>
          </motion.div>

          <motion.h1
            className="font-display text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight"
            style={{ color: "oklch(0.22 0.05 50)" }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Pure. Natural.
            <br />
            <span style={{ color: "oklch(0.55 0.14 42)" }}>
              From Our Home to Yours.
            </span>
          </motion.h1>

          <motion.p
            className="text-lg md:text-xl max-w-2xl mx-auto mb-3 leading-relaxed"
            style={{ color: "oklch(0.45 0.06 55)" }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
          >
            Handcrafted Indian soaps made with 100% natural ingredients —
            Ayurvedic herbs, cold-pressed oils, and ancient recipes passed down
            through generations. Every bar tells a story of care.
          </motion.p>

          {/* Badges */}
          <motion.div
            className="flex flex-wrap justify-center gap-3 mb-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
          >
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
              <Leaf className="w-3.5 h-3.5" /> 100% Natural
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-amber-100 text-amber-800 border border-amber-200">
              <Heart className="w-3.5 h-3.5" /> Handcrafted
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-teal-100 text-teal-800 border border-teal-200">
              <Recycle className="w-3.5 h-3.5" /> ♻️ Eco Packaging
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55 }}
          >
            <Button
              data-ocid="hero.primary_button"
              size="lg"
              className="px-10 py-4 text-lg font-bold rounded-full shadow-warm hover:shadow-lg transition-all hover:-translate-y-1"
              style={{
                backgroundColor: "oklch(0.55 0.14 42)",
                color: "oklch(0.975 0.015 75)",
              }}
              onClick={() =>
                document
                  .getElementById("products")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Shop Now ✨
            </Button>
          </motion.div>
        </div>

        {/* Ornamental bottom border */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            viewBox="0 0 1440 40"
            className="w-full"
            style={{ display: "block" }}
            aria-hidden="true"
            role="presentation"
          >
            <title>Decorative wave</title>
            <path
              d="M0,20 Q180,0 360,20 Q540,40 720,20 Q900,0 1080,20 Q1260,40 1440,20 L1440,40 L0,40 Z"
              fill="oklch(0.975 0.015 75)"
              opacity="0.6"
            />
          </svg>
        </div>
      </section>

      {/* ===== CELEBRITY AMBASSADOR AD ===== */}
      <CelebrityAdSection />

      {/* ===== PRODUCTS SECTION ===== */}
      <section id="products" className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-14"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="ornamental-divider mb-4">
              <span
                className="font-display text-sm tracking-[0.2em] uppercase"
                style={{ color: "oklch(0.55 0.14 42)" }}
              >
                Crafted with Love
              </span>
            </div>
            <h2
              className="font-display text-4xl md:text-5xl font-bold mb-4"
              style={{ color: "oklch(0.22 0.05 50)" }}
            >
              Our Products
            </h2>
            <p
              className="text-lg max-w-xl mx-auto"
              style={{ color: "oklch(0.45 0.06 55)" }}
            >
              Each product is handmade in small batches to ensure the highest
              quality. No chemicals, no shortcuts — just pure natural goodness.
            </p>
          </motion.div>

          {/* Products Grid */}
          {isLoading ? (
            <ProductSkeleton />
          ) : (
            <div
              data-ocid="products.list"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {displayProducts.slice(0, 6).map((product, index) => (
                <ProductCard
                  key={product.name}
                  product={product}
                  index={index}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ===== COMING SOON SECTION ===== */}
      <section
        className="py-20"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.92 0.03 70) 0%, oklch(0.975 0.015 75) 100%)",
        }}
      >
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="ornamental-divider mb-4">
              <span
                className="font-display text-sm tracking-[0.2em] uppercase"
                style={{ color: "oklch(0.55 0.14 42)" }}
              >
                Available Everywhere Soon
              </span>
            </div>
            <h2
              className="font-display text-4xl md:text-5xl font-bold"
              style={{ color: "oklch(0.22 0.05 50)" }}
            >
              Coming Soon On
            </h2>
          </motion.div>

          <div className="flex flex-col sm:flex-row gap-6 justify-center max-w-2xl mx-auto">
            {/* Blinkit Card */}
            <motion.div
              data-ocid="coming_soon.blinkit_card"
              className="flex-1 rounded-2xl border-2 overflow-hidden shadow-card text-center p-8"
              style={{
                borderColor: "#F8CB46",
                backgroundColor: "#FFFBEA",
              }}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              whileHover={{ scale: 1.03 }}
            >
              <div
                className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center text-3xl font-black shadow-lg"
                style={{ backgroundColor: "#F8CB46", color: "#1A1A1A" }}
              >
                ⚡
              </div>
              <h3
                className="font-display text-2xl font-bold mb-1"
                style={{ color: "#1A1A1A" }}
              >
                Blinkit
              </h3>
              <p className="text-sm text-gray-500 mb-4">10-minute delivery</p>
              <span
                className="inline-block px-4 py-2 rounded-full text-sm font-bold border-2"
                style={{
                  backgroundColor: "#F8CB46",
                  borderColor: "#E5B800",
                  color: "#1A1A1A",
                }}
              >
                🕐 Coming Soon
              </span>
            </motion.div>

            {/* Zepto Card */}
            <motion.div
              data-ocid="coming_soon.zepto_card"
              className="flex-1 rounded-2xl border-2 overflow-hidden shadow-card text-center p-8"
              style={{
                borderColor: "#8B2FC9",
                backgroundColor: "#F9F0FF",
              }}
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              whileHover={{ scale: 1.03 }}
            >
              <div
                className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center text-3xl font-black shadow-lg"
                style={{ backgroundColor: "#8B2FC9", color: "#FFFFFF" }}
              >
                🚀
              </div>
              <h3
                className="font-display text-2xl font-bold mb-1"
                style={{ color: "#8B2FC9" }}
              >
                Zepto
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Lightning fast delivery
              </p>
              <span
                className="inline-block px-4 py-2 rounded-full text-sm font-bold border-2"
                style={{
                  backgroundColor: "#8B2FC9",
                  borderColor: "#7A25B5",
                  color: "#FFFFFF",
                }}
              >
                🕐 Coming Soon
              </span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===== WHY CHOOSE US SECTION ===== */}
      <section id="about" className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-14"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="ornamental-divider mb-4">
              <span
                className="font-display text-sm tracking-[0.2em] uppercase"
                style={{ color: "oklch(0.55 0.14 42)" }}
              >
                Our Promise
              </span>
            </div>
            <h2
              className="font-display text-4xl md:text-5xl font-bold"
              style={{ color: "oklch(0.22 0.05 50)" }}
            >
              Why Choose Gharana?
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: "🌿",
                title: "100% Natural Ingredients",
                description:
                  "Every ingredient is carefully sourced from trusted Indian farmers. No parabens, no sulfates, no synthetic fragrances. Just nature's best, as it should be.",
                color: "bg-emerald-50 border-emerald-200",
                iconBg: "bg-emerald-100",
              },
              {
                icon: "🙏",
                title: "Handcrafted with Love",
                description:
                  "Each bar is lovingly made by skilled artisans using traditional cold-process methods. Small batches ensure consistent quality and personal care in every cake.",
                color: "bg-amber-50 border-amber-200",
                iconBg: "bg-amber-100",
              },
              {
                icon: "♻️",
                title: "Eco Friendly Packaging",
                description:
                  "Our packaging is 100% biodegradable and plastic-free. From seed paper wraps to recycled cardboard boxes — we care for your skin AND our planet.",
                color: "bg-teal-50 border-teal-200",
                iconBg: "bg-teal-100",
              },
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                className={`rounded-2xl border-2 p-8 text-center card-lift ${feature.color}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
              >
                <div
                  className={`w-16 h-16 rounded-full mx-auto mb-5 flex items-center justify-center text-3xl ${feature.iconBg}`}
                >
                  {feature.icon}
                </div>
                <h3
                  className="font-display text-xl font-bold mb-3"
                  style={{ color: "oklch(0.22 0.05 50)" }}
                >
                  {feature.title}
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "oklch(0.45 0.06 55)" }}
                >
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== REVIEWS SECTION ===== */}
      <section
        className="py-20"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.38 0.09 55) 0%, oklch(0.28 0.08 50) 100%)",
        }}
      >
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2
              className="font-display text-4xl md:text-5xl font-bold"
              style={{ color: "oklch(0.975 0.015 75)" }}
            >
              What Our Customers Say
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                name: "Priya Sharma",
                location: "Mumbai",
                text: "The Haldi Chandan soap has transformed my skin! I've been using it for 3 months and my complexion has never been better. Totally worth every rupee.",
              },
              {
                name: "Anjali Mehta",
                location: "Delhi",
                text: "Such a pure, natural scent! The Rose Garden soap lathers beautifully and leaves my skin so soft. My whole family has switched to Gharana now.",
              },
              {
                name: "Kavya Reddy",
                location: "Bangalore",
                text: "Finally a brand that keeps its promise of no chemicals! The Neem Aloe soap cleared my skin within weeks. Highly recommend to everyone!",
              },
            ].map((review, i) => (
              <motion.div
                key={review.name}
                className="rounded-2xl p-6"
                style={{ backgroundColor: "oklch(0.45 0.09 55 / 0.5)" }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <FiveStars />
                <p
                  className="mt-3 mb-4 text-sm leading-relaxed italic"
                  style={{ color: "oklch(0.9 0.02 72)" }}
                >
                  "{review.text}"
                </p>
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm"
                    style={{
                      backgroundColor: "oklch(0.78 0.14 65)",
                      color: "oklch(0.22 0.05 50)",
                    }}
                  >
                    {review.name[0]}
                  </div>
                  <div>
                    <p
                      className="font-semibold text-sm"
                      style={{ color: "oklch(0.975 0.015 75)" }}
                    >
                      {review.name}
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: "oklch(0.75 0.04 65)" }}
                    >
                      {review.location} • Verified Buyer
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer
        id="contact"
        className="py-14 border-t border-border"
        style={{ backgroundColor: "oklch(0.22 0.05 50)" }}
      >
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-start gap-10 mb-10">
            {/* Brand */}
            <div className="max-w-xs">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-12 h-12 rounded-full overflow-hidden bg-cream border-2"
                  style={{ borderColor: "oklch(0.78 0.14 65)" }}
                >
                  <img
                    src="/assets/generated/gharana-logo-transparent.dim_400x400.png"
                    alt="Gharana Soaps"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span
                  className="font-display text-xl font-bold"
                  style={{ color: "oklch(0.975 0.015 75)" }}
                >
                  Gharana Soaps<sup className="text-xs">™</sup>
                </span>
              </div>
              <p
                className="text-sm leading-relaxed mb-3"
                style={{ color: "oklch(0.72 0.04 65)" }}
              >
                Bringing the goodness of traditional Indian soap-making to every
                home. Pure. Natural. Handcrafted.
              </p>
              <p
                className="text-sm font-medium mb-3"
                style={{ color: "oklch(0.78 0.08 130)" }}
              >
                ♻️ Committed to eco-friendly, sustainable packaging in all our
                products.
              </p>
              {/* No Return Policy notice in footer */}
              <div
                className="flex items-start gap-2 px-3 py-2 rounded-lg border text-xs"
                style={{
                  borderColor: "oklch(0.55 0.12 30)",
                  backgroundColor: "oklch(0.28 0.07 30 / 0.6)",
                  color: "oklch(0.78 0.08 30)",
                }}
              >
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>No Return Policy:</strong> All sales are final. No
                  returns or exchanges accepted.
                </span>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4
                className="font-display font-bold mb-4"
                style={{ color: "oklch(0.975 0.015 75)" }}
              >
                Quick Links
              </h4>
              <ul className="space-y-2">
                {["Home", "Products", "About Us", "Contact Us"].map((link) => (
                  <li key={link}>
                    <a
                      href={`#${link.toLowerCase().replace(" ", "-")}`}
                      className="text-sm transition-colors hover:opacity-80"
                      style={{ color: "oklch(0.72 0.04 65)" }}
                    >
                      {link}
                    </a>
                  </li>
                ))}
                <li>
                  <span
                    className="text-xs font-medium"
                    style={{ color: "oklch(0.65 0.08 30)" }}
                  >
                    ⚠ No Returns / No Exchanges
                  </span>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4
                className="font-display font-bold mb-4"
                style={{ color: "oklch(0.975 0.015 75)" }}
              >
                Get in Touch
              </h4>
              <div
                className="space-y-2 text-sm"
                style={{ color: "oklch(0.72 0.04 65)" }}
              >
                <p>📧 hello@gharanasoaps.in</p>
                <p>📞 +91 98765 43210</p>
                <p>📍 Jaipur, Rajasthan, India</p>
              </div>

              {/* Social Links */}
              <div className="flex gap-3 mt-4">
                {["Instagram", "Facebook", "Twitter"].map((social) => (
                  <a
                    key={social}
                    href={`https://${social.toLowerCase()}.com`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all hover:scale-110"
                    style={{
                      backgroundColor: "oklch(0.38 0.09 55)",
                      color: "oklch(0.78 0.14 65)",
                    }}
                    title={social}
                    aria-label={social}
                  >
                    {social[0]}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div
            className="pt-6 border-t flex flex-col sm:flex-row justify-between items-center gap-3 text-sm"
            style={{
              borderColor: "oklch(0.38 0.09 55)",
              color: "oklch(0.55 0.04 60)",
            }}
          >
            <p>
              © {new Date().getFullYear()} Gharana Soaps™. All Rights Reserved.
            </p>
            <p>
              Founded by{" "}
              <span
                className="font-semibold"
                style={{ color: "oklch(0.78 0.14 65)" }}
              >
                Yash Jaiswal
              </span>
            </p>
          </div>
        </div>
      </footer>

      {/* ===== CART DRAWER ===== */}
      <CartDrawer
        open={cartOpen}
        onOpenChange={setCartOpen}
        cartItems={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
      />

      {/* ===== AI CHAT WIDGET ===== */}
      <ChatWidget />
    </div>
  );
}
