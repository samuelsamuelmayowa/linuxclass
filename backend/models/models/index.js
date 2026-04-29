const { Product } = require("./products");
const { ProductImage } = require("./productimages");
const { User } = require("./user");
const { ProductLocationStock } = require("./ProductLocationStock");
const { Location } = require("./Location");
const { Order, Notification } = require("./Order");
const OrderItem = require("./OrderItem");
const Invoice = require("./Invoice");
const { Message } = require("./message");
const { Conversation } = require("./Conversation");
const { LoyaltyAccount } = require("./LoyaltyAccount");
const { LoyaltyTransaction } = require("./LoyaltyTransaction");
const { Reward } = require("./Reward");
const { RewardRedemption } = require("./RewardRedemption");
const LoyaltyActivity = require("./LoyaltyActivity");
const { LoyaltyTier } = require("./LoyaltyTier");
const { LocationStaff } = require("./LocationStaff");
const { LocationBankAccount } = require("./LocationBankAccount");
const { Transaction } = require("./Transaction");
const { TransactionItem } = require("./TransactionItem");
const { ActivityLog } = require("./ActivityLog");
const WholesaleTier = require("./WholesaleTier");
const Franchise = require('./Franchise');
const WholesaleProductPricing = require("./WholesaleProductPricing");
const WholesaleAccount = require("./WholesaleAccount");
const WholesaleOrder = require("./WholesaleOrder");
const FranchiseProductPricing = require("./FranchiseProductPricing");
const FranchiseProductRequestItem = require("./FranchiseProductRequestItem");
const FranchiseProductRequest = require("./FranchiseProductRequest");
const FranchiseBusinessDayStockCount = require("./FranchiseBusinessDayStockCount");
const FranchiseBusinessDay = require("./FranchiseBusinessDay");
const FranchiseRemittance = require('./FranchiseRemittance')
const FranchiseInventory = require('./FranchiseInventory')
const FranchiseSale = require('./FranchiseSale');
const FranchiseSaleItem = require('./FranchiseSaleItem');
const InventoryRequest = require("./InventoryRequest");
const DeliveryZone = require('./DeliveryZone')
// const ActivityLog = require("./ActivityLog");

// //   MODULE EXPORTS
module.exports = {
  InventoryRequest,
  Product,
  ProductImage,
  User,
  Location,
  ProductLocationStock,
  Order,
  OrderItem,
  Notification,
  Invoice,
  Conversation,
  Message,
  LoyaltyAccount,
  LoyaltyTransaction,
  Reward,
  LoyaltyActivity,
  ActivityLog,
  RewardRedemption,
  WholesaleTier,
  Franchise,
  FranchiseProductRequest,
  FranchiseProductPricing,
  FranchiseProductRequestItem,
  FranchiseBusinessDay,
  FranchiseRemittance,
  FranchiseInventory,
  FranchiseBusinessDayStockCount,
  FranchiseSale,
  FranchiseSaleItem,
  DeliveryZone
};




const models = {};
models.User = require("./user").User;
models.LocationStaff = require("./LocationStaff").LocationStaff;
models.Location = require("./Location").Location;
// const { sequelize } = require("../db");

Object.values(models).forEach((model) => {
  if (model.associate) {
    model.associate(models);
  }
});

// Order.belongsTo(User, {
//   foreignKey: "rider_id",
//   as: "rider",
// });
// User.hasMany(Order, {
//   foreignKey: "rider_id",
//   as: "assigned_orders",
// });



Order.belongsTo(User, {
  foreignKey: "rider_id",
  as: "rider",
});

User.hasMany(Order, {
  foreignKey: "rider_id",
  as: "assigned_orders",
});


// DeliveryZone.js
DeliveryZone.belongsTo(Location, {
  foreignKey: "pickup_location_id",
  as: "pickup_location",
});

Location.hasMany(DeliveryZone, {
  foreignKey: "pickup_location_id",
  as: "zones",
});

Order.belongsTo(Location, {
  foreignKey: "location_id",
  as: "pickup_location",
});

// OrderItem.belongsTo(Product, {
//   foreignKey: "product_id",
//   targetKey: "productid", // ⚠️ your UUID field
//   as: "product",
// });


// Product.hasMany(ProductImage, {
//   foreignKey: "product_id",
//   as: "images",
// });

// ProductImage.belongsTo(Product, {
//   foreignKey: "product_id",
//   as: "product",
// });



FranchiseInventory.belongsTo(Product, {
  // foreignKey: "product_id",
  // as: "product"
  foreignKey: "product_id",   // UUID in inventory
  targetKey: "productid",     // UUID in products ✅
  as: "product"
});

Product.hasMany(FranchiseInventory, {
  foreignKey: "product_id",
  as: "inventories"
});


FranchiseRemittance.belongsTo(Franchise, {
  foreignKey: "franchise_id",
});

FranchiseBusinessDay.hasMany(FranchiseBusinessDayStockCount, {
  foreignKey: "business_day_id",
  as: "stock_counts",
});

FranchiseBusinessDayStockCount.belongsTo(FranchiseBusinessDay, {
  foreignKey: "business_day_id",
});

FranchiseProductRequestItem.belongsTo(Product, {
  foreignKey: "product_id",
  targetKey: "productid",
  as: "product"
});

Product.hasMany(FranchiseProductRequestItem, {
  foreignKey: "product_id",
  sourceKey: "productid",
  as: "requestItems"
});


FranchiseProductRequest.hasMany(FranchiseProductRequestItem, {
  foreignKey: "request_id",
  as: "items",
});

FranchiseProductRequestItem.belongsTo(FranchiseProductRequest, {
  foreignKey: "request_id",
});

// Product.hasMany(FranchiseProductPricing, {
//   foreignKey: "product_id",
// });

Product.hasMany(FranchiseProductPricing, {
  foreignKey: "product_id",
  sourceKey: "productid"
});
FranchiseProductPricing.belongsTo(Product, {
  foreignKey: "product_id",
  targetKey: "productid"
});

FranchiseProductRequest.belongsTo(Franchise, {
  foreignKey: "franchise_id",
  as: "franchise"
});

Franchise.hasMany(FranchiseProductRequest, {
  foreignKey: "franchise_id",
  as: "requests"
});

// FranchiseSale associations
FranchiseSale.hasMany(FranchiseSaleItem, {
  foreignKey: "sale_id",
  as: "items"
});

FranchiseSaleItem.belongsTo(FranchiseSale, {
  foreignKey: "sale_id",
  as: "sale" // ✅ ADD THIS
});

// FranchiseProductPricing.belongsTo(Product, {
//   foreignKey: "product_id",
// });


WholesaleAccount.belongsTo(User, {
  foreignKey: "customer_id",
  as: "customer",
});

User.hasOne(WholesaleAccount, {
  foreignKey: "customer_id",
  as: "wholesaleAccount",
})


WholesaleAccount.belongsTo(WholesaleTier, {
  foreignKey: "tier_id",
  as: "tier",
});

WholesaleTier.hasMany(WholesaleAccount, {
  foreignKey: "tier_id",
});


// orders
WholesaleOrder.belongsTo(WholesaleAccount, {
  foreignKey: "wholesale_account_id",
});

WholesaleAccount.hasMany(WholesaleOrder, {
  foreignKey: "wholesale_account_id",
});


// pricing
WholesaleProductPricing.belongsTo(Product, {
  foreignKey: "product_id",
});

WholesaleProductPricing.belongsTo(WholesaleTier, {
  foreignKey: "tier_id",
});

/* ======================
   ASSOCIATIONS
====================== */

Franchise.belongsTo(User, {
  foreignKey: "user_id",
  as: "user",
});

Franchise.belongsTo(WholesaleTier, {
  foreignKey: "tier_id",
  as: "tier",
});




// Location.hasMany(ProductLocationStock, { as: "stocks", foreignKey: "location_id" });
// ProductLocationStock.belongsTo(Location, { foreignKey: "location_id" });

ProductLocationStock.belongsTo(Product, {
  foreignKey: "product_id",
});
// Transaction ↔ User
Transaction.belongsTo(User, {
  foreignKey: "staff_id",
  as: "staff",
});

Transaction.belongsTo(User, {
  foreignKey: "customer_id",
  as: "customer",
});

Transaction.belongsTo(User, {
  foreignKey: "deleted_by",
  as: "deletedBy",
}); // just added this now 

ActivityLog.belongsTo(User, {
  foreignKey: "user_id",
  as: "user",
});

// Transaction ↔ Location
Transaction.belongsTo(Location, {
  foreignKey: "location_id",
  as: "location",
});

// Transaction ↔ Items
Transaction.hasMany(TransactionItem, {
  foreignKey: "transaction_id",
  as: "items",
});

// Optional reverse associations
User.hasMany(Transaction, {
  foreignKey: "staff_id",
  as: "staff_transactions",
});

User.hasMany(Transaction, {
  foreignKey: "customer_id",
  as: "customer_transactions",
});

Location.hasMany(Transaction, {
  foreignKey: "location_id",
  as: "transactions",
});

TransactionItem.belongsTo(Transaction, {
  foreignKey: "transaction_id",
});



// Location.hasMany(LocationStaff, {
//   foreignKey: "location_id",
//   as: "staff",
// });

// // LocationStaff model
// LocationStaff.belongsTo(Location, {
//   foreignKey: "location_id",
// });

// User.belongsToMany(Location, {
//   through: "location_staff",
//   foreignKey: "user_id",
//   otherKey: "location_id",
// });

// Location.belongsToMany(User, {
//   through: "location_staff",
//   foreignKey: "location_id",
//   otherKey: "user_id",
// });

/* ===== LOYALTY FINAL CLEAN BUILD ===== */

// Order.belongsTo(User, { as: "customers", foreignKey: "customer_id" });   i remove this line for report sake 
// Order.belongsTo(Location, { as: "locations", foreignKey: "location_id" });    // this is working before 
Order.hasMany(OrderItem, { as: "order_items", foreignKey: "order_id" });

// Each user has one loyalty account
User.hasOne(LoyaltyAccount, { foreignKey: "customer_id", as: "loyalty_account" });
LoyaltyAccount.belongsTo(User, { foreignKey: "customer_id", as: "customer" });

// LoyaltyAccount -> LoyaltyTier (ONLY ONE ALIAS)
LoyaltyAccount.belongsTo(LoyaltyTier, { foreignKey: "tier_id", as: "tier" });
LoyaltyTier.hasMany(LoyaltyAccount, { foreignKey: "tier_id", as: "accounts" });

// LoyaltyAccount -> RewardRedemptions
LoyaltyAccount.hasMany(RewardRedemption, { foreignKey: "loyalty_account_id", as: "redemptions" });
RewardRedemption.belongsTo(LoyaltyAccount, { foreignKey: "loyalty_account_id", as: "account" });

// Reward -> RewardRedemptions
Reward.hasMany(RewardRedemption, { foreignKey: "reward_id", as: "reward_redemptions" });
RewardRedemption.belongsTo(Reward, { foreignKey: "reward_id", as: "reward" });

// Customer -> RewardRedemptions
User.hasMany(RewardRedemption, { foreignKey: "customer_id", as: "reward_history" });
RewardRedemption.belongsTo(User, { foreignKey: "customer_id", as: "customer" });


//   ORDER SYSTEM

Order.belongsTo(User, { foreignKey: "customer_id", as: "customer" });
Order.belongsTo(User, { foreignKey: "sales_agent_id", as: "sales_agent" });

User.hasMany(Order, { foreignKey: "customer_id", as: "customer_orders" });
User.hasMany(Order, { foreignKey: "sales_agent_id", as: "sales_orders" });

Order.belongsTo(Location, { foreignKey: "location_id", as: "location" });
Location.hasMany(Order, { foreignKey: "location_id", as: "orders" });

Order.hasOne(Invoice, { foreignKey: "order_id", as: "invoice" });
Invoice.belongsTo(Order, { foreignKey: "order_id", as: "order" });

Order.hasMany(OrderItem, { foreignKey: "order_id", as: "items" });
OrderItem.belongsTo(Order, { foreignKey: "order_id", as: "order" });

OrderItem.belongsTo(Product, { foreignKey: "product_id", as: "product" });
Product.hasMany(OrderItem, { foreignKey: "product_id", as: "orderItems" });

InventoryRequest.belongsTo(Product, {
  foreignKey: "product_id",
  as: "product"
});

InventoryRequest.belongsTo(Location, {
  foreignKey: "from_location_id",
  as: "from_location"
});

InventoryRequest.belongsTo(Location, {
  foreignKey: "to_location_id",
  as: "to_location"
});


Product.hasMany(InventoryRequest, {
  foreignKey: "product_id"
});

Location.hasMany(InventoryRequest, {
  foreignKey: "from_location_id",
  as: "sent_requests"
});

Location.hasMany(InventoryRequest, {
  foreignKey: "to_location_id",
  as: "received_requests"
});
// PRODUCT SYSTEM

Product.hasMany(ProductImage, { foreignKey: "product_id", as: "images" });
ProductImage.belongsTo(Product, { foreignKey: "product_id" });

Product.belongsTo(User, { foreignKey: "created_by", as: "creator" });
User.hasMany(Product, { foreignKey: "created_by", as: "created_products" });

//   PRODUCT ↔ LOCATION (STOCK SYSTEM)

Product.belongsToMany(Location, {
  through: ProductLocationStock,
  foreignKey: "product_id",
  otherKey: "location_id",
  as: "locations"
});

Location.belongsToMany(Product, {
  through: ProductLocationStock,
  foreignKey: "location_id",
  otherKey: "product_id",
  as: "products"
});

Product.hasMany(ProductLocationStock, { foreignKey: "product_id", as: "stock_records" });
ProductLocationStock.belongsTo(Product, { foreignKey: "product_id", as: "product" });

Location.hasMany(ProductLocationStock, { foreignKey: "location_id", as: "stocks" });
ProductLocationStock.belongsTo(Location, { foreignKey: "location_id", as: "location" });


//MESSAGING SYSTEM

Conversation.hasMany(Message, { foreignKey: "conversation_id", as: "messages", onDelete: "CASCADE" });
Message.belongsTo(Conversation, { foreignKey: "conversation_id", as: "conversation" });

User.hasMany(Message, { foreignKey: "sender_id", as: "sentMessages" });
Message.belongsTo(User, { foreignKey: "sender_id", as: "sender" });

User.hasMany(Message, { foreignKey: "receiver_id", as: "receivedMessages" });
Message.belongsTo(User, { foreignKey: "receiver_id", as: "receiver" });

User.hasMany(Conversation, { foreignKey: "created_by", as: "createdConversations" });
Conversation.belongsTo(User, { foreignKey: "created_by", as: "creator" });

User.hasMany(Conversation, { foreignKey: "assigned_to", as: "assignedConversations" });
Conversation.belongsTo(User, { foreignKey: "assigned_to", as: "assignee" });

// ----------------------------------------------------------------
// const { Product } = require("./products");
// const { ProductImage } = require("./productimages");
// const { User } = require("./user");
// const { ProductLocationStock } = require("./ProductLocationStock");
// const { Location } = require("./Location");
// const { Order, Notification } = require("./Order");
// const OrderItem = require("./OrderItem");
// const Invoice = require("./Invoice");
// const { Message } = require("./message");
// const { Conversation } = require("./Conversation");
// const { LoyaltyAccount } = require("./LoyaltyAccount");
// const { LoyaltyTransaction } = require("./LoyaltyTransaction");
// const { Reward } = require("./Reward");
// const { RewardRedemption } = require("./RewardRedemption");
// const LoyaltyActivity = require("./LoyaltyActivity");
// const { LoyaltyTier } = require("./LoyaltyTier");

//    MODULE EXPORTS
// module.exports = {
//   Product,
//   ProductImage,
//   User,
//   Location,
//   ProductLocationStock,
//   Order,
//   OrderItem,
//   Notification,
//   Invoice,
//   Conversation,
//   Message,
//   LoyaltyAccount,
//   LoyaltyTransaction,
//   Reward,
//   LoyaltyActivity,
//   RewardRedemption,
// }


// // Redeemed reward info
// RewardRedemption.belongsTo(Reward, {
//   foreignKey: "reward_id",
//   as: "rewardInfo" // <--- FIXED HERE
// });

// // Customer loyalty account
// RewardRedemption.belongsTo(LoyaltyAccount, {
//   foreignKey: "loyalty_account_id",
//   as: "account",
// });

// // Loyalty tier through the account
// LoyaltyAccount.belongsTo(LoyaltyTier, {
//   foreignKey: "tier_id",
//   as: "loyaltyTier"
// });



// // RewardRedemption <-> Customer
// RewardRedemption.belongsTo(User, {
//   foreignKey: "customer_id",
//   as: "customer"
// });

// User.hasMany(RewardRedemption, {
//   foreignKey: "customer_id",
//   as: "redemptions"
// });

// // RewardRedemption <-> Reward
// RewardRedemption.belongsTo(Reward, {
//   foreignKey: "reward_id",
//   as: "reward"
// });

// Reward.hasMany(RewardRedemption, {
//   foreignKey: "reward_id",
//   as: "redemptions"
// });



// Order.belongsTo(User, {
//   foreignKey: "customer_id",
//   as: "customers",
// });



// Order.hasMany(OrderItem, { foreignKey: "order_id" });
// OrderItem.belongsTo(Order, { foreignKey: "order_id" });
// User.hasMany(LoyaltyActivity, {
//   foreignKey: "customer_id",
//   as: "activities"
// });
// Order.hasMany(LoyaltyActivity, { foreignKey: "order_id", as: "order_activities" });


// User.hasMany(LoyaltyActivity, {
//   foreignKey: "customer_id",
//   as: "loyalty_history",
// });

// LoyaltyActivity.belongsTo(User, {
//   foreignKey: "customer_id",
//   as: "customer",
// });


// Order.belongsTo(Location, {
//   foreignKey: "location_id",
//   as: "locations",
// });

// Order.hasMany(OrderItem, {
//   foreignKey: "order_id",
//   as: "order_items",
// });

// User.hasMany(Order, {
//   foreignKey: "customer_id",
//   as: "customer_orders",
// });

//    LOYALTY SYSTEM
// ===OrderItem.belongsTo(Order, {
//   foreignKey: "order_id",
//   as: "order",
// });

// // LoyaltyAccount → Transactions
// LoyaltyAccount.hasMany(LoyaltyTransaction, {
//   foreignKey: "loyalty_account_id",
// });
// LoyaltyTransaction.belongsTo(LoyaltyAccount, {
//   foreignKey: "loyalty_account_id",
// });

// // LoyaltyAccount → RewardRedemptions
// LoyaltyAccount.hasMany(RewardRedemption, {
//   foreignKey: "loyalty_account_id",
// });
// RewardRedemption.belongsTo(LoyaltyAccount, {
//   foreignKey: "loyalty_account_id",
// });

// // Reward → RewardRedemptions
// Reward.hasMany(RewardRedemption, { foreignKey: "reward_id" });
// RewardRedemption.belongsTo(Reward, { foreignKey: "reward_id" });

// // User → LoyaltyAccount
// User.hasOne(LoyaltyAccount, { foreignKey: "customer_id" });
// LoyaltyAccount.belongsTo(User, { foreignKey: "customer_id" });

// // User → RewardRedemptions
// User.hasMany(RewardRedemption, { foreignKey: "customer_id" });
// RewardRedemption.belongsTo(User, { foreignKey: "customer_id" });

//    ORDER SYSTEM

// // Order → Customer
// Order.belongsTo(User, { foreignKey: "customer_id", as: "customer" });

// // Order → Sales Agent
// Order.belongsTo(User, { foreignKey: "sales_agent_id", as: "sales_agent" });

// // User → Orders (customer)
// User.hasMany(Order, { foreignKey: "customer_id" });

// // User → Orders (sales agent)
// User.hasMany(Order, { foreignKey: "sales_agent_id" });

// // Order → Location
// Order.belongsTo(Location, { foreignKey: "location_id", as: "location" });
// Location.hasMany(Order, { foreignKey: "location_id", as: "orders" });

// // Order → Invoice
// Order.hasOne(Invoice, { foreignKey: "order_id", as: "invoice" });
// Invoice.belongsTo(Order, { foreignKey: "order_id", as: "order" });

// // Order → OrderItems
// Order.hasMany(OrderItem, { foreignKey: "order_id", as: "items" });
// OrderItem.belongsTo(Order, { foreignKey: "order_id", as: "order" });

// // OrderItem → Product
// OrderItem.belongsTo(Product, { foreignKey: "product_id", as: "product" });
// Product.hasMany(OrderItem, { foreignKey: "product_id", as: "orderItems" });

//    PRODUCT SYSTEM

// // Product → Images
// Product.hasMany(ProductImage, { foreignKey: "product_id", as: "images" });
// ProductImage.belongsTo(Product, { foreignKey: "product_id" });

// // Product → Creator
// Product.belongsTo(User, { foreignKey: "created_by", as: "creator" });
// User.hasMany(Product, { foreignKey: "created_by" });

//    PRODUCT ↔ LOCATION (STOCK SYSTEM)

// Product.belongsToMany(Location, {
//   through: ProductLocationStock,
//   foreignKey: "product_id",
//   otherKey: "location_id",
//   as: "locations",
// });

// Location.belongsToMany(Product, {
//   through: ProductLocationStock,
//   foreignKey: "location_id",
//   otherKey: "product_id",
//   as: "products",
// });

// Product.hasMany(ProductLocationStock, {
//   foreignKey: "product_id",
//   as: "locationStocks",
// });
// ProductLocationStock.belongsTo(Product, {
//   foreignKey: "product_id",
//   as: "product",
// });

// Location.hasMany(ProductLocationStock, {
//   foreignKey: "location_id",
//   as: "stocks",
// });
// ProductLocationStock.belongsTo(Location, {
//   foreignKey: "location_id",
//   as: "location",
// });

//    MESSAGING SYSTEM

// // Conversation → Messages
// Conversation.hasMany(Message, {
//   foreignKey: "conversation_id",
//   as: "messages",
//   onDelete: "CASCADE",
// });
// Message.belongsTo(Conversation, {
//   foreignKey: "conversation_id",
//   as: "conversation",
// });

// // User → Sent Messages
// User.hasMany(Message, {
//   foreignKey: "sender_id",
//   as: "sentMessages",
// });
// Message.belongsTo(User, {
//   foreignKey: "sender_id",
//   as: "sender",
// });

// // User → Received Messages
// User.hasMany(Message, {
//   foreignKey: "receiver_id",
//   as: "receivedMessages",
// });
// Message.belongsTo(User, {
//   foreignKey: "receiver_id",
//   as: "receiver",
// });

// // User → Conversations
// User.hasMany(Conversation, {
//   foreignKey: "created_by",
//   as: "createdConversations",
// });
// Conversation.belongsTo(User, {
//   foreignKey: "created_by",
//   as: "creator",
// });

// // Assigned conversations
// User.hasMany(Conversation, {
//   foreignKey: "assigned_to",
//   as: "assignedConversations",
// });
// Conversation.belongsTo(User, {
//   foreignKey: "assigned_to",
//   as: "assignee",
// });



// ------------------------------------------------------------------------------------------------------------------------------------




// // const { Product } = require("./products");
// // const { ProductImage } = require("./productimages");
// // const { User } = require("./user");
// // const { ProductLocationStock } = require("./ProductLocationStock");
// // const { Location } = require("./Location");
// // const { Order, Notification } = require("./Order");
// // const OrderItem = require("./OrderItem");
// // const Invoice = require("./Invoice");
// // const { Message } = require("./message");
// // const { Conversation } = require("./Conversation");
// // const { LoyaltyAccount } = require("./LoyaltyAccount");
// // const { LoyaltyTransaction } = require("./LoyaltyTransaction");
// // const { Reward } = require("./Reward");
// // const { RewardRedemption } = require("./RewardRedemption");

// // module.exports = {
// //   LoyaltyAccount,
// //   LoyaltyTransaction,
// //   Reward,
// //   RewardRedemption,
// //   Conversation,
// //   Message,
// //   Product,
// //   ProductImage,
// //   Location,
// //   ProductLocationStock,
// //   User,
// //   Order,
// //   OrderItem,
// //   Notification,
// // };

// //    LOYALTY SYSTEM RELATIONSHIPS

// // // LoyaltyAccount <-> Transactions
// // LoyaltyAccount.hasMany(LoyaltyTransaction, {
// //   foreignKey: "loyalty_account_id",
// // });
// // LoyaltyTransaction.belongsTo(LoyaltyAccount, {
// //   foreignKey: "loyalty_account_id",
// // });

// // // LoyaltyAccount <-> RewardRedemptions
// // LoyaltyAccount.hasMany(RewardRedemption, {
// //   foreignKey: "loyalty_account_id",
// // });
// // RewardRedemption.belongsTo(LoyaltyAccount, {
// //   foreignKey: "loyalty_account_id",
// // });

// // // Reward <-> RewardRedemption
// // Reward.hasMany(RewardRedemption, { foreignKey: "reward_id" });
// // RewardRedemption.belongsTo(Reward, { foreignKey: "reward_id" });

// // // User <-> LoyaltyAccount
// // User.hasOne(LoyaltyAccount, { foreignKey: "customer_id", sourceKey: "id" });
// // LoyaltyAccount.belongsTo(User, { foreignKey: "customer_id", targetKey: "id" });

// // // User <-> RewardRedemption
// // User.hasMany(RewardRedemption, { foreignKey: "customer_id" });
// // RewardRedemption.belongsTo(User, { foreignKey: "customer_id" });



// //    ORDER SYSTEM RELATIONSHIPS

// // // ORDER belongs to USER (customer)
// // Order.belongsTo(User, { foreignKey: "customer_id", as: "customer" });

// // // ORDER belongs to LOCATION
// // Order.belongsTo(Location, { foreignKey: "location_id", as: "location" });

// // // INVOICE <-> ORDER
// // Invoice.belongsTo(Order, { foreignKey: "order_id", as: "order" });
// // Order.hasOne(Invoice, { foreignKey: "order_id", as: "invoice" });

// // // ORDER <-> ORDER ITEMS (PRIMARY)
// // Order.hasMany(OrderItem, {
// //   foreignKey: "order_id",
// //   as: "items",
// // });
// // OrderItem.belongsTo(Order, {
// //   foreignKey: "order_id",
// //   as: "order",
// // });

// // // ORDER ITEM <-> PRODUCT
// // OrderItem.belongsTo(Product, {
// //   foreignKey: "product_id",
// //   as: "product",
// // });
// // Product.hasMany(OrderItem, {
// //   foreignKey: "product_id",
// //   as: "orderItems",
// // });



// //    PRODUCT SYSTEM RELATIONSHIPS

// // // Product <-> Images
// // Product.hasMany(ProductImage, {
// //   foreignKey: "product_id",
// //   as: "images",
// // });
// // ProductImage.belongsTo(Product, { foreignKey: "product_id" });

// // // Product <-> Creator (User)
// // Product.belongsTo(User, { foreignKey: "created_by", as: "creator" });



// //    PRODUCT ↔ LOCATION (Stock Mapping)

// // Product.belongsToMany(Location, {
// //   through: ProductLocationStock,
// //   foreignKey: "product_id",
// //   otherKey: "location_id",
// //   as: "locations",
// // });

// // Location.belongsToMany(Product, {
// //   through: ProductLocationStock,
// //   foreignKey: "location_id",
// //   otherKey: "product_id",
// //   as: "products",
// // });

// // Product.hasMany(ProductLocationStock, {
// //   foreignKey: "product_id",
// //   as: "locationStocks",
// // });
// // ProductLocationStock.belongsTo(Product, {
// //   foreignKey: "product_id",
// //   as: "product",
// // });

// // Location.hasMany(ProductLocationStock, {
// //   foreignKey: "location_id",
// //   as: "stocks",
// // });
// // ProductLocationStock.belongsTo(Location, {
// //   foreignKey: "location_id",
// //   as: "location",
// // });



// //    MESSAGING SYSTEM

// // Conversation.hasMany(Message, {
// //   foreignKey: "conversation_id",
// //   as: "messages",
// //   onDelete: "CASCADE",
// // });
// // Message.belongsTo(Conversation, {
// //   foreignKey: "conversation_id",
// //   as: "conversation",
// // });

// // // User <-> Messages (Sender)
// // User.hasMany(Message, {
// //   foreignKey: "sender_id",
// //   as: "sentMessages",
// // });
// // Message.belongsTo(User, {
// //   foreignKey: "sender_id",
// //   as: "sender",
// // });

// // // User <-> Messages (Receiver)
// // User.hasMany(Message, {
// //   foreignKey: "receiver_id",
// //   as: "receivedMessages",
// // });
// // Message.belongsTo(User, {
// //   foreignKey: "receiver_id",
// //   as: "receiver",
// // });

// // // User <-> Conversations
// // User.hasMany(Conversation, {
// //   foreignKey: "created_by",
// //   as: "createdConversations",
// // });
// // Conversation.belongsTo(User, {
// //   foreignKey: "created_by",
// //   as: "creator",
// // });

// // User.hasMany(Conversation, {
// //   foreignKey: "assigned_to",
// //   as: "assignedConversations",
// // });
// // Conversation.belongsTo(User, {
// //   foreignKey: "assigned_to",
// //   as: "assignee",
// // });


// // Product.belongsTo(User, {
// //   foreignKey: "created_by",
// //   onUpdate: "CASCADE",
// //   onDelete: "NO ACTION",
// // });

// // // A User can create many products
// // User.hasMany(Product, {
// //   foreignKey: "created_by",
// // });




































// // // end ehre

// // // const { Product } = require("./products");
// // // const { ProductImage } = require("./productimages");
// // // const { User } = require("./user");
// // // const { ProductLocationStock } = require("./ProductLocationStock");
// // // const { Location } = require("./Location");
// // // const { Order, Notification } = require("./Order");
// // // const OrderItem = require("./OrderItem");
// // // const Invoice = require("./Invoice");
// // // const { Message } = require("./message");
// // // const { Conversation } = require("./Conversation");
// // // const { LoyaltyAccount } = require("./LoyaltyAccount");
// // // const { LoyaltyTransaction } = require("./LoyaltyTransaction");
// // // const { Reward } = require("./Reward");
// // // const { RewardRedemption } = require("./RewardRedemption");


// // // // Basic relations
// // // LoyaltyAccount.hasMany(LoyaltyTransaction, {
// // //   foreignKey: "loyalty_account_id",
// // // });
// // // LoyaltyTransaction.belongsTo(LoyaltyAccount, {
// // //   foreignKey: "loyalty_account_id",
// // // });

// // // LoyaltyAccount.hasMany(RewardRedemption, {
// // //   foreignKey: "loyalty_account_id",
// // // });
// // // RewardRedemption.belongsTo(LoyaltyAccount, {
// // //   foreignKey: "loyalty_account_id",
// // // });

// // // Reward.hasMany(RewardRedemption, { foreignKey: "reward_id" });
// // // RewardRedemption.belongsTo(Reward, { foreignKey: "reward_id" });

// // // // If you have a Customer model, also relate it:

// // // User.hasOne(LoyaltyAccount, { foreignKey: "customer_id", sourceKey: "id" });
// // // LoyaltyAccount.belongsTo(User, { foreignKey: "customer_id", targetKey: "id" });

// // // User.hasMany(RewardRedemption, {
// // //   foreignKey: "customer_id",
// // //   sourceKey: "id",
// // // });
// // // RewardRedemption.belongsTo(User, {
// // //   foreignKey: "customer_id",
// // //   targetKey: "id",
// // // });
// // //    PRODUCT ↔ LOCATION (via ProductLocationStock)
// // // // ORDER → LOCATION
// // // Order.belongsTo(Location, {
// // //   foreignKey: "location_id",
// // //   as: "location",
// // // });
// // // Order.belongsTo(User, {
// // //   foreignKey: "customer_id",
// // //   as: "customer",
// // // });
// // // Invoice.belongsTo(Order, {
// // //   foreignKey: "order_id",
// // //   as: "order",
// // // });

// // // // ✅ Order has one Invoice
// // // Order.hasOne(Invoice, {
// // //   foreignKey: "order_id",
// // //   as: "invoice",
// // // });


// // // // Order -> OrderItem
// // // Order.hasMany(OrderItem, {
// // //   as: "items",
// // //   foreignKey: "order_id",
// // // });

// // // OrderItem.belongsTo(Order, {
// // //   as: "order",
// // //   foreignKey: "order_id",
// // // });

// // // // Product -> OrderItem
// // // Product.hasMany(OrderItem, {
// // //   as: "order_items",
// // //   foreignKey: "product_id",
// // // });

// // // OrderItem.belongsTo(Product, {
// // //   as: "product",
// // //   foreignKey: "product_id",
// // // });
// // // Location.hasMany(Order, {
// // //   foreignKey: "location_id",
// // //   as: "orders",
// // // });

// // // Product.belongsToMany(Location, {
// // //   through: ProductLocationStock,
// // //   foreignKey: "product_id",
// // //   otherKey: "location_id",
// // //   as: "locations",
// // // });

// // // Location.belongsToMany(Product, {
// // //   through: ProductLocationStock,
// // //   foreignKey: "location_id",
// // //   otherKey: "product_id",
// // //   as: "products",
// // // });

// // // Product.hasMany(ProductLocationStock, {
// // //   foreignKey: "product_id",
// // //   as: "locationStocks",
// // // });

// // // Location.hasMany(ProductLocationStock, {
// // //   foreignKey: "location_id",
// // //   as: "stocks",
// // // });

// // // ProductLocationStock.belongsTo(Product, {
// // //   foreignKey: "product_id",
// // //   as: "product",
// // // });

// // // ProductLocationStock.belongsTo(Location, {
// // //   foreignKey: "location_id",
// // //   as: "location",
// // // });

// // //    PRODUCT → IMAGES
// // // Product.hasMany(ProductImage, {
// // //   foreignKey: "product_id",
// // //   as: "images",
// // // });

// // // ProductImage.belongsTo(Product, {
// // //   foreignKey: "product_id",
// // // });

// // //    PRODUCT → CREATOR
// // // Product.belongsTo(User, {
// // //   foreignKey: "created_by",
// // //   as: "creator",
// // // });

// // //    USER → LOCATION
// // // User.belongsTo(Location, {
// // //   foreignKey: "location_id",
// // //   as: "location",
// // // });

// // // Location.hasMany(User, {
// // //   foreignKey: "location_id",
// // //   as: "staff",
// // // });

// // //    ORDER → ORDER ITEMS
// // // Order.hasMany(OrderItem, {
// // //   foreignKey: "order_id",
// // //   as: "items",
// // // });

// // // OrderItem.belongsTo(Order, {
// // //   foreignKey: "order_id",
// // //   as: "order",
// // // });

// // //    ORDER ITEM → PRODUCT
// // // OrderItem.belongsTo(Product, {
// // //   foreignKey: "product_id",
// // //   as: "product",
// // // });

// // // Product.hasMany(OrderItem, {
// // //   foreignKey: "product_id",
// // //   as: "orderItems",
// // // });

// // //    ORDER → NOTIFICATIONS
// // // Order.hasMany(Notification, {
// // //   foreignKey: "order_id",
// // //   as: "notifications",
// // // });

// // // Notification.belongsTo(Order, {
// // //   foreignKey: "order_id",
// // //   as: "order",
// // // });



// // // Conversation.hasMany(Message, {
// // //   foreignKey: "conversation_id",
// // //   as: "messages",
// // //   onDelete: "CASCADE",
// // // });

// // // // A Message belongs to a Conversation
// // // Message.belongsTo(Conversation, {
// // //   foreignKey: "conversation_id",
// // //   as: "conversation",
// // // });

// // //    USER ↔ MESSAGE

// // // // Sender relationship
// // // User.hasMany(Message, {
// // //   foreignKey: "sender_id",
// // //   as: "sentMessages"
// // // });

// // // Message.belongsTo(User, {
// // //   foreignKey: "sender_id",
// // //   as: "sender"
// // // });

// // // // Receiver relationship
// // // User.hasMany(Message, {
// // //   foreignKey: "receiver_id",
// // //   as: "receivedMessages"
// // // });

// // // Message.belongsTo(User, {
// // //   foreignKey: "receiver_id",
// // //   as: "receiver"
// // // });

// // //    USER ↔ CONVERSATION

// // // // User creates conversations
// // // User.hasMany(Conversation, {
// // //   foreignKey: "created_by",
// // //   as: "createdConversations"
// // // });

// // // Conversation.belongsTo(User, {
// // //   foreignKey: "created_by",
// // //   as: "creator"
// // // });

// // // // Staff assigned to conversation
// // // User.hasMany(Conversation, {
// // //   foreignKey: "assigned_to",
// // //   as: "assignedConversations"
// // // });

// // // Conversation.belongsTo(User, {
// // //   foreignKey: "assigned_to",
// // //   as: "assignee"
// // // });
// // // module.exports = {
// // //   LoyaltyAccount,
// // //   LoyaltyTransaction,
// // //   Reward,
// // //   RewardRedemption,
// // //   Conversation,
// // //   Message,
// // //   Product,
// // //   ProductImage,
// // //   Location,
// // //   ProductLocationStock,
// // //   User,
// // //   Order,
// // //   OrderItem,
// // //   Notification,
// // // };

// // // // const { Product } = require("./products");
// // // // const { ProductImage } = require("./productimages");
// // // // const { User } = require("./user");
// // // // const { ProductLocationStock } = require("./ProductLocationStock");
// // // // const { Location } = require("./Location");
// // // // const { Order, Notification } = require("./Order");
// // // // const OrderItem = require("./OrderItem");

// // // //    PRODUCT ↔ LOCATION (via ProductLocationStock)

// // // // // Many-to-Many link using ProductLocationStock
// // // // Product.belongsToMany(Location, {
// // // //   through: ProductLocationStock,
// // // //   foreignKey: "product_id",
// // // //   otherKey: "location_id",
// // // //   as: "locations",
// // // // });

// // // // Location.belongsToMany(Product, {
// // // //   through: ProductLocationStock,
// // // //   foreignKey: "location_id",
// // // //   otherKey: "product_id",
// // // //   as: "products",
// // // // });

// // // // // Direct stock relationship (very important for queries)
// // // // Product.hasMany(ProductLocationStock, {
// // // //   foreignKey: "product_id",
// // // //   as: "locationStocks",
// // // // });

// // // // Location.hasMany(ProductLocationStock, {
// // // //   foreignKey: "location_id",
// // // //   as: "stocks",
// // // // });

// // // // ProductLocationStock.belongsTo(Product, {
// // // //   foreignKey: "product_id",
// // // //   as: "product",
// // // // });

// // // // ProductLocationStock.belongsTo(Location, {
// // // //   foreignKey: "location_id",
// // // //   as: "location",
// // // // });


// // // //    PRODUCT → IMAGES

// // // // Product.hasMany(ProductImage, {
// // // //   foreignKey: "product_id",
// // // //   as: "images",
// // // // });

// // // // ProductImage.belongsTo(Product, {
// // // //   foreignKey: "product_id",
// // // // });


// // // //    PRODUCT → CREATOR (USER)

// // // // Product.belongsTo(User, {
// // // //   foreignKey: "created_by",
// // // //   as: "creator",
// // // // });


// // // //    USER → LOCATION (STAFF SYSTEM)

// // // // User.belongsTo(Location, {
// // // //   foreignKey: "location_id",
// // // //   as: "location",
// // // // });

// // // // Location.hasMany(User, {
// // // //   foreignKey: "location_id",
// // // //   as: "staff",
// // // // });
// // // // Order.hasMany(Notification, { foreignKey: "order_id" });
// // // // Notification.belongsTo(Order, { foreignKey: "order_id" });

// // // // Order.hasMany(OrderItem, {
// // // //   foreignKey: "order_id",
// // // //   as: "items"
// // // // });

// // // // // Each OrderItem belongs to an Order
// // // // OrderItem.belongsTo(Order, {
// // // //   foreignKey: "order_id",
// // // //   as: "order"
// // // // });
// // // // Order.hasMany(OrderItem, {
// // // //   foreignKey: "order_id",
// // // //   as: "items",
// // // // });

// // // // OrderItem.belongsTo(Order, {
// // // //   foreignKey: "order_id",
// // // //   as: "order",
// // // // });

// // // // // ✅ IMPORTANT: OrderItem → Product association
// // // // OrderItem.belongsTo(Product, {
// // // //   foreignKey: "product_id",
// // // //   as: "product",
// // // // });

// // // // // (optional) reverse if needed
// // // // Product.hasMany(OrderItem, {
// // // //   foreignKey: "product_id",
// // // //   as: "orderItems",
// // // // });


// // // // module.exports = {
// // // //   Product,
// // // //   ProductImage,
// // // //   Location,
// // // //   ProductLocationStock,
// // // //   User,
// // // // };







// LoyaltyAccount → User (owner)
// User.hasOne(LoyaltyAccount, { foreignKey: "customer_id", as: "loyalty_account" });
// LoyaltyAccount.belongsTo(User, { foreignKey: "customer_id", as: "customer" });

// // LoyaltyAccount → LoyaltyTier (tier reference)
// LoyaltyAccount.belongsTo(LoyaltyTier, { foreignKey: "tier_id", as: "tier" });
// LoyaltyTier.hasMany(LoyaltyAccount, { foreignKey: "tier_id", as: "accounts" });

// // LoyaltyAccount → Transactions
// LoyaltyAccount.hasMany(LoyaltyTransaction, { foreignKey: "loyalty_account_id", as: "transactions" });
// LoyaltyTransaction.belongsTo(LoyaltyAccount, { foreignKey: "loyalty_account_id", as: "account" });

// // LoyaltyAccount → RewardRedemptions
// LoyaltyAccount.hasMany(RewardRedemption, { foreignKey: "loyalty_account_id", as: "redemptions" });
// RewardRedemption.belongsTo(LoyaltyAccount, { foreignKey: "loyalty_account_id", as: "account" });

// // Reward → RewardRedemptions
// Reward.hasMany(RewardRedemption, { foreignKey: "reward_id", as: "reward_redemptions" });
// RewardRedemption.belongsTo(Reward, { foreignKey: "reward_id", as: "reward" });

// // User → RewardRedemptions
// User.hasMany(RewardRedemption, { foreignKey: "customer_id", as: "reward_history" });
// RewardRedemption.belongsTo(User, { foreignKey: "customer_id", as: "customer" });











// // // // const { Product } = require("./products");
// // // // const { ProductImage } = require("./productimages");
// // // // const { User } = require("./user");
// // // // const { ProductLocationStock } = require("./ProductLocationStock");
// // // // const { Location } = require("./Location");
// // // // const { LocationProductStock } = require("./LocationProductStock");

// // // // // Relations
// // // // Location.belongsToMany(Product, {
// // // //   through: LocationProductStock,
// // // //   foreignKey: "location_id",
// // // //   as: "products"
// // // // });
// // // // Product.belongsToMany(Location, {
// // // //   through: LocationProductStock,
// // // //   foreignKey: "product_id",
// // // //   as: "locations"
// // // // })

// // // // // Product → Images
// // // // Product.hasMany(ProductImage, { foreignKey: "product_id", as: "images" });
// // // // ProductImage.belongsTo(Product, { foreignKey: "product_id" });

// // // // // Product → Creator
// // // // Product.belongsTo(User, { foreignKey: "created_by", as: "creator" });
// // // // // User → Location
// // // // User.belongsTo(Location, { foreignKey: "location_id", as: "location" });
// // // // Location.hasMany(User, { foreignKey: "location_id", as: "staff" });

// // // // // Product → Location → Stock
// // // // Product.hasMany(ProductLocationStock, { foreignKey: "product_id", as: "locationStocks" });
// // // // Location.hasMany(ProductLocationStock, { foreignKey: "location_id", as: "stocks" });

// // // // ProductLocationStock.belongsTo(Product, { foreignKey: "product_id", as: "product" });
// // // // ProductLocationStock.belongsTo(Location, { foreignKey: "location_id", as: "location" });
// // // // module.exports = {
// // // //   Product,
// // // //   ProductImage,
// // // //   Location,
// // // //   ProductLocationStock,
// // // //   User,
// // // // };
