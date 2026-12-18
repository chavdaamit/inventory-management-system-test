import { useEffect, useState, useContext } from "react";

import {
  Container,
  Navbar,
  Button,
  Row,
  Col,
  Card,
  Form,
  Table,
  Alert,
  Spinner,
  Badge,
} from "react-bootstrap";

import AxiosInstance from "../../services/AxiosInstance";
import { AuthContext } from "../../context/AuthContext";

export default function CustomerDashboard() {
  const { user, logout } = useContext(AuthContext);

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);

  const loadProducts = async () => {
    try {
      const res = await AxiosInstance.get("/products");
      const data = res.data.products || res.data;
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Products load failed");
    }
  };

  const loadOrders = async () => {
    try {
      const res = await AxiosInstance.get("/orders/my");
      const data = res.data.orders || res.data;
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Orders load failed");
    }
  };

  useEffect(() => {
    const fetchAll = async () => {
      await Promise.all([loadProducts(), loadOrders()]);
      setLoading(false);
    };
    fetchAll();
  }, []);

  const handleQuantityChange = (id, value) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const addToCart = (product) => {
    setError("");
    setMessage("");

    const productId = product._id || product.id;
    const quantity = Number(quantities[productId] ?? 1);

    if (!productId) {
      setError("Product ID not found.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      setError("Please enter a valid quantity.");
      return;
    }

    const existingItem = cart.find((item) => item.productId === productId);
    const totalRequested =
      (existingItem ? existingItem.quantity : 0) + quantity;

    if (totalRequested > Number(product.stock)) {
      setError("Insufficient stock available.");
      return;
    }

    setCart((prev) => {
      if (existingItem) {
        return prev.map((item) =>
          item.productId === productId
            ? {
                ...item,
                quantity: item.quantity + quantity,
                price: product.price,
              }
            : item,
        );
      }

      return [
        ...prev,
        {
          productId,
          name: product.name,
          price: product.price,
          quantity,
        },
      ];
    });

    setQuantities((prev) => ({
      ...prev,
      [productId]: 1,
    }));

    setMessage(`${product.name} added to cart.`);
  };

  const updateCartQuantity = (productId, nextQuantity) => {
    setError("");
    setMessage("");

    const latestProduct = products.find((p) => (p._id || p.id) === productId);
    const maxStock = latestProduct ? Number(latestProduct.stock) : Infinity;

    if (!Number.isInteger(nextQuantity) || nextQuantity < 1) {
      return;
    }

    if (nextQuantity > maxStock) {
      setError("Insufficient stock available.");
      return;
    }

    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: nextQuantity }
          : item,
      ),
    );
  };

  const removeFromCart = (productId) => {
    setError("");
    setMessage("");
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const clearCart = () => {
    setError("");
    setMessage("");
    setCart([]);
  };

  const placeOrder = async () => {
    setError("");
    setMessage("");

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    try {
      setPlacingOrder(true);

      const orderData = {
        products: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      };

      const res = await AxiosInstance.post("/orders", orderData);

      setCart([]);
      setMessage(res.data.message || "Order placed successfully!");

      await Promise.all([loadProducts(), loadOrders()]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Order placement failed. Please try again.",
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  const filteredProducts = products.filter((product) =>
    product.name?.toLowerCase().includes(searchTerm.trim().toLowerCase()),
  );

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0,
  );

  return (
    <>
      <Navbar bg="dark" variant="dark" className="px-3">
        <Navbar.Brand>Inventory Store</Navbar.Brand>

        <Navbar.Text className="ms-auto me-3">
          Welcome, {user?.name || "Customer"}
        </Navbar.Text>

        <Button type="button" variant="outline-light" onClick={logout}>
          Logout
        </Button>
      </Navbar>

      <Container className="py-4">
        <h2 className="mb-4">Customer Dashboard</h2>

        {error && (
          <Alert
            variant="danger"
            role="status"
            aria-live="polite"
            dismissible
            onClose={() => setError("")}
          >
            {error}
          </Alert>
        )}

        {message && (
          <Alert
            variant="success"
            role="status"
            aria-live="polite"
            dismissible
            onClose={() => setMessage("")}
          >
            {message}
          </Alert>
        )}

        <Card className="p-3 mb-4 shadow-sm">
          <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
            <h4 className="mb-0">
              Shopping Cart{" "}
              <Badge bg="secondary" pill>
                {cartItemCount}
              </Badge>
            </h4>

            {cart.length > 0 && (
              <Button
                type="button"
                variant="outline-danger"
                size="sm"
                onClick={clearCart}
                disabled={placingOrder}
              >
                Clear Cart
              </Button>
            )}
          </div>

          {cart.length === 0 ? (
            <p className="text-muted mb-0">
              Your cart is empty. Add products below to place an order.
            </p>
          ) : (
            <>
              <div tabIndex={0} role="region" aria-label="Shopping cart items">
                <Table responsive bordered hover className="align-middle mb-3">
                  <thead className="table-light">
                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Quantity</th>
                      <th>Subtotal</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.map((item) => (
                      <tr key={item.productId}>
                        <td>{item.name}</td>
                        <td>₹{item.price}</td>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline-secondary"
                              aria-label={`Decrease quantity for ${item.name}`}
                              disabled={item.quantity <= 1 || placingOrder}
                              onClick={() =>
                                updateCartQuantity(
                                  item.productId,
                                  item.quantity - 1,
                                )
                              }
                            >
                              -
                            </Button>
                            <span>{item.quantity}</span>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline-secondary"
                              aria-label={`Increase quantity for ${item.name}`}
                              disabled={placingOrder}
                              onClick={() =>
                                updateCartQuantity(
                                  item.productId,
                                  item.quantity + 1,
                                )
                              }
                            >
                              +
                            </Button>
                          </div>
                        </td>
                        <td>₹{Number(item.price) * item.quantity}</td>
                        <td>
                          <Button
                            type="button"
                            size="sm"
                            variant="danger"
                            disabled={placingOrder}
                            onClick={() => removeFromCart(item.productId)}
                          >
                            Remove
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>

              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                <h5 className="mb-0">Cart Total: ₹{cartTotal}</h5>
                <Button
                  type="button"
                  variant="success"
                  disabled={placingOrder}
                  onClick={placeOrder}
                >
                  {placingOrder ? "Placing Order..." : "Place Order"}
                </Button>
              </div>
            </>
          )}
        </Card>

        <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-3">
          <h4 className="mb-0">Available Products</h4>

          <search className="w-100" style={{ maxWidth: "360px" }}>
            <Form
              onSubmit={(e) => e.preventDefault()}
              className="d-flex gap-2 align-items-end"
            >
              <Form.Group controlId="product-search" className="flex-grow-1">
                <Form.Label className="small text-muted mb-1">
                  Search Products by Name
                </Form.Label>
                <Form.Control
                  type="search"
                  name="search"
                  placeholder="Search by product name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                />
              </Form.Group>
              {searchTerm && (
                <Button
                  type="button"
                  variant="outline-secondary"
                  onClick={() => setSearchTerm("")}
                >
                  Clear
                </Button>
              )}
            </Form>
          </search>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" />
            <p className="mt-2">Loading products...</p>
          </div>
        ) : (
          <Row>
            {filteredProducts.map((product) => {
              const id = product._id || product.id;

              return (
                <Col md={4} sm={6} xs={12} className="mb-4" key={id}>
                  <Card className="h-100 shadow-sm">
                    <Card.Body className="d-flex flex-column">
                      <Card.Title>{product.name}</Card.Title>

                      <p className="mb-2">
                        <strong>Category:</strong>{" "}
                        {product.category || "General"}
                      </p>

                      <h5 className="text-success">₹{product.price}</h5>

                      <p>
                        <strong>Available Stock:</strong> {product.stock}
                      </p>

                      <Form.Group className="mb-3" controlId={`qty-${id}`}>
                        <Form.Label>Quantity</Form.Label>

                        <Form.Control
                          type="number"
                          min="1"
                          max={product.stock}
                          value={quantities[id] ?? 1}
                          disabled={product.stock <= 0}
                          onChange={(e) =>
                            handleQuantityChange(id, e.target.value)
                          }
                        />
                      </Form.Group>

                      <Button
                        type="button"
                        variant="primary"
                        className="w-100 mt-auto"
                        disabled={product.stock <= 0}
                        onClick={() => addToCart(product)}
                      >
                        {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              );
            })}

            {filteredProducts.length === 0 && (
              <Col>
                <Alert variant="info">
                  {products.length === 0
                    ? "No products available."
                    : "No products match your search."}
                </Alert>
              </Col>
            )}
          </Row>
        )}

        <h4 className="mt-4 mb-3">My Orders</h4>

        <div tabIndex={0} role="region" aria-label="My order history">
          <Table responsive bordered hover className="align-middle">
            <thead className="table-dark">
              <tr>
                <th>Order ID</th>
                <th>Products</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order._id || order.id}>
                  <td>{order._id || order.id}</td>

                  <td>
                    {order.products?.map((item, index) => (
                      <div key={index}>
                        {item.productId?.name || "Product"} × {item.quantity}
                      </div>
                    ))}
                  </td>

                  <td>₹{order.totalAmount ?? "-"}</td>

                  <td>
                    <span
                      className={`badge ${
                        order.status === "Completed"
                          ? "bg-success"
                          : order.status === "Cancelled"
                            ? "bg-danger"
                            : order.status === "Processing"
                              ? "bg-info"
                              : "bg-warning text-dark"
                      }`}
                    >
                      {order.status || "Pending"}
                    </span>
                  </td>

                  <td>
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleDateString()
                      : "-"}
                  </td>
                </tr>
              ))}

              {orders.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center">
                    No orders yet.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </Container>
    </>
  );
}
