const express = require("express");
const cors = require("cors");
const { graphqlHTTP } = require("express-graphql");
require("dotenv").config();

const connectMongoDB = require("./db");
const schema = require("./graphql/schema");

const app = express();

app.use(cors());
app.use(express.json());

app.use(
  "/graphql",
  graphqlHTTP({
    schema: schema,
    graphiql: true,
  })
);

const PORT = process.env.PORT || 8082;

connectMongoDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Order GraphQL service running on port ${PORT}`);
      console.log(`GraphQL URL: http://localhost:${PORT}/graphql`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
  });