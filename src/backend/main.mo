import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";

actor {
  type Category = {
    #moisturizing;
    #herbal;
    #luxury;
  };

  type Product = {
    name : Text;
    description : Text;
    priceINR : Nat;
    category : Category;
    rating : Nat; // fixed 5-star rating
  };

  type Banner = { text : Text };

  let products = Map.empty<Text, Product>();
  var banner : ?Banner = null;

  // Initialize data
  public shared ({ caller }) func init() : async () {
    if (products.size() > 0) {
      Runtime.trap("Canister already initialized");
    };

    products.add(
      "Rose Garden",
      {
        name = "Rose Garden";
        description = "Refreshing rose fragrance with natural oils";
        priceINR = 40;
        category = #moisturizing;
        rating = 5;
      },
    );

    products.add(
      "Haldi Chandan",
      {
        name = "Haldi Chandan";
        description = "Traditional turmeric and sandalwood blend";
        priceINR = 50;
        category = #herbal;
        rating = 5;
      },
    );

    products.add(
      "Neem Aloe",
      {
        name = "Neem Aloe";
        description = "Anti-bacterial neem with soothing aloe vera";
        priceINR = 45;
        category = #herbal;
        rating = 5;
      },
    );

    products.add(
      "Milk & Honey",
      {
        name = "Milk & Honey";
        description = "Rich creamy blend with honey extract";
        priceINR = 60;
        category = #luxury;
        rating = 5;
      },
    );

    banner := ?{ text = "Happy Holi! Flat 5% OFF on all soaps. Use code HOLI5 at checkout." };
  };

  public query ({ caller }) func getAllProducts() : async [Product] {
    products.values().toArray();
  };

  public query ({ caller }) func getProductByName(name : Text) : async Product {
    switch (products.get(name)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { product };
    };
  };

  public query ({ caller }) func getBanner() : async Text {
    switch (banner) {
      case (null) { Runtime.trap("No active banner") };
      case (?b) { b.text };
    };
  };
};
