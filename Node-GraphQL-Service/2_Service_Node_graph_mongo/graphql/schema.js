const {
  GraphQLObjectType,
  GraphQLString,
  GraphQLInt,
  GraphQLFloat,
  GraphQLID,
  GraphQLSchema,
  GraphQLList,
  GraphQLNonNull,
} = require("graphql");

const axios = require("axios");
const Order = require("../models/Order");

const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL;

const OrderType = new GraphQLObjectType({
  name: "Order",
  fields: () => ({
    id: { type: GraphQLID },
    productId: { type: GraphQLInt },
    productName: { type: GraphQLString },
    quantity: { type: GraphQLInt },
    totalPrice: { type: GraphQLFloat },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
  }),
});

const RootQuery = new GraphQLObjectType({
  name: "RootQueryType",
  fields: {
    orders: {
      type: new GraphQLList(OrderType),
      resolve() {
        return Order.find();
      },
    },

    order: {
      type: OrderType,
      args: {
        id: { type: new GraphQLNonNull(GraphQLID) },
      },
      resolve(parent, args) {
        return Order.findById(args.id);
      },
    },
  },
});

const Mutation = new GraphQLObjectType({
  name: "Mutation",
  fields: {
    createOrder: {
      type: OrderType,
      args: {
        productId: { type: new GraphQLNonNull(GraphQLInt) },
        quantity: { type: new GraphQLNonNull(GraphQLInt) },
      },
      async resolve(parent, args) {
        const productResponse = await axios.get(
          `${PRODUCT_SERVICE_URL}/${args.productId}`
        );

        const product = productResponse.data;

        if (product.quantity < args.quantity) {
          throw new Error("Insufficient product quantity");
        }

        const order = new Order({
          productId: product.id,
          productName: product.name,
          quantity: args.quantity,
          totalPrice: product.price * args.quantity,
        });

        return order.save();
      },
    },

    updateOrder: {
      type: OrderType,
      args: {
        id: { type: new GraphQLNonNull(GraphQLID) },
        quantity: { type: new GraphQLNonNull(GraphQLInt) },
      },
      async resolve(parent, args) {
        const order = await Order.findById(args.id);

        if (!order) {
          throw new Error("Order not found");
        }

        const productResponse = await axios.get(
          `${PRODUCT_SERVICE_URL}/${order.productId}`
        );

        const product = productResponse.data;

        order.quantity = args.quantity;
        order.totalPrice = product.price * args.quantity;

        return order.save();
      },
    },

    deleteOrder: {
      type: GraphQLString,
      args: {
        id: { type: new GraphQLNonNull(GraphQLID) },
      },
      async resolve(parent, args) {
        const order = await Order.findByIdAndDelete(args.id);

        if (!order) {
          throw new Error("Order not found");
        }

        return "Order deleted successfully";
      },
    },
  },
});

module.exports = new GraphQLSchema({
  query: RootQuery,
  mutation: Mutation,
});