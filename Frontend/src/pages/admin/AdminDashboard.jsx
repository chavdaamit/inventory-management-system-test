import { useEffect, useState, useContext } from "react";
import {
  Container,
  Navbar,
  Button,
  Form,
  Table,
  Row,
  Col,
  Card,
  Alert,
  Spinner,
  Badge,
} from "react-bootstrap";
import AxiosInstance from "../../services/AxiosInstance";
import { AuthContext } from "../../context/AuthContext";

const ORDER_STATUSES = ["Pending", "Processing", "Completed", "Cancelled"];

export default function AdminDashboard() {
  const { user, logout } = useContext(AuthContext);

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    price: "",
    stock: "",
    category: "",
  });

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
      const res = await AxiosInstance.get("/orders");
      const data = res.data.orders || res.data;
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setOrders([]);
      setError(err.response?.data?.message || "Orders load failed");
    }
  };

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      await Promise.all([loadProducts(), loadOrders()]);
      setLoading(false);
    };
    fetchAll();
  }, []);

  const totalProducts = products.length;
  const totalAvailableStock = products.reduce(
    (sum, product) => sum + (Number(product.stock) || 0),
    0,
  );

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      name: "",
      price: "",
      stock: "",
      category: "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!Number.isFinite(price) || price <= 0) {
      setError("Price must be greater than 0");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError("Stock must be a non-negative integer");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        name: form.name.trim(),
        category: form.category.trim(),
        price,
        stock,
      };

      if (editingId) {
        await AxiosInstance.put(`/products/${editingId}`, payload);
        setMessage("Product updated successfully");
      } else {
        await AxiosInstance.post("/products", payload);
        setMessage("Product added successfully");
      }

      resetForm();
      await loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Product save failed");
    } finally {
      setSaving(false);
    }
  };

  const editProduct = (product) => {
    setError("");
    setMessage("");
    setEditingId(product._id || product.id);
    setForm({
      name: product.name || "",
      price: product.price ?? "",
      stock: product.stock ?? "",
      category: product.category || "",
    });
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    setError("");
    setMessage("");

    try {
      await AxiosInstance.delete(`/products/${id}`);
      setMessage("Product deleted successfully");
      await loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    }
  };

  const updateStatus = async (id, status) => {
    setError("");
    setMessage("");

    try {
      await AxiosInstance.patch(`/orders/${id}/status`, { status });
      setMessage("Order status updated successfully");
      await Promise.all([loadOrders(), loadProducts()]);
    } catch (err) {
      setError(err.response?.data?.message || "Status update failed");
    }
  };

  const getStatusBadgeVariant = (status) => {
    if (status === "Completed") return "success";
    if (status === "Cancelled") return "danger";
    if (status === "Processing") return "info";
    return "warning";
  };

  return (
    <>
      <Navbar bg="dark" variant="dark" className="px-3">
        <Navbar.Brand>Inventory Admin</Navbar.Brand>
        <Navbar.Text className="ms-auto me-3">{user?.name}</Navbar.Text>
        <Button type="button" variant="outline-light" onClick={logout}>
          Logout
        </Button>
      </Navbar>

      <Container className="py-4">
        <h2 className="mb-4">Admin Dashboard</h2>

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

        <Row className="mb-4 g-3">
          <Col sm={6}>
            <Card className="shadow-sm border-0 bg-primary text-white">
              <Card.Body>
                <Card.Subtitle className="mb-2 opacity-75">
                  Total Products
                </Card.Subtitle>
                <Card.Title className="fs-2 fw-bold mb-0">
                  {totalProducts}
                </Card.Title>
              </Card.Body>
            </Card>
          </Col>
          <Col sm={6}>
            <Card className="shadow-sm border-0 bg-success text-white">
              <Card.Body>
                <Card.Subtitle className="mb-2 opacity-75">
                  Total Available Stock
                </Card.Subtitle>
                <Card.Title className="fs-2 fw-bold mb-0">
                  {totalAvailableStock}
                </Card.Title>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Card className="p-3 mb-4 shadow-sm">
          <h4 className="mb-3">
            {editingId ? "Update Product" : "Add Product"}
          </h4>

          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="product-name">
                  <Form.Label>Product Name</Form.Label>
                  <Form.Control
                    name="name"
                    placeholder="Enter product name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="product-category">
                  <Form.Label>Category</Form.Label>
                  <Form.Control
                    name="category"
                    placeholder="Enter category"
                    value={form.category}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="product-price">
                  <Form.Label>Price</Form.Label>
                  <Form.Control
                    type="number"
                    name="price"
                    placeholder="Enter price"
                    value={form.price}
                    onChange={handleChange}
                    min="0.01"
                    step="any"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="product-stock">
                  <Form.Label>Available Stock</Form.Label>
                  <Form.Control
                    type="number"
                    name="stock"
                    placeholder="Enter available stock"
                    value={form.stock}
                    onChange={handleChange}
                    min="0"
                    step="1"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Product"
                  : "Add Product"}
            </Button>
            {editingId && (
              <Button
                type="button"
                className="ms-2"
                variant="secondary"
                onClick={resetForm}
              >
                Cancel
              </Button>
            )}
          </Form>
        </Card>

        <h4 className="mb-3">All Products</h4>
        {loading ? (
          <div className="text-center py-4">
            <Spinner animation="border" />
            <p className="mt-2">Loading dashboard data...</p>
          </div>
        ) : (
          <>
            <div tabIndex={0} role="region" aria-label="All products table">
              <Table responsive bordered hover>
                <thead className="table-dark">
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p._id || p.id}>
                      <td>{p.name}</td>
                      <td>{p.category}</td>
                      <td>₹{p.price}</td>
                      <td>{p.stock}</td>
                      <td>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => editProduct(p)}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="danger"
                          className="ms-2"
                          onClick={() => deleteProduct(p._id || p.id)}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {products.length === 0 && (
                    <tr>
                      <td colSpan="5" className="text-center">
                        No products found
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </div>

            <h4 className="mt-5 mb-3">All Orders</h4>
            <div tabIndex={0} role="region" aria-label="All orders table">
              <Table responsive bordered hover className="align-middle">
                <thead className="table-dark">
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Products</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Update Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => {
                    const orderId = o._id || o.id;
                    const isLocked =
                      o.status === "Cancelled" || o.status === "Completed";

                    return (
                      <tr key={orderId}>
                        <td>{orderId}</td>
                        <td>{o.userId?.name || o.userId?.email || "-"}</td>
                        <td>
                          {o.products?.map((item, idx) => (
                            <div key={idx}>
                              {item.productId?.name || "Product"} ×{" "}
                              {item.quantity}
                            </div>
                          ))}
                        </td>
                        <td>₹{o.totalAmount ?? "-"}</td>
                        <td>
                          <Badge
                            bg={getStatusBadgeVariant(o.status)}
                            text={o.status === "Pending" ? "dark" : undefined}
                          >
                            {o.status}
                          </Badge>
                        </td>
                        <td>
                          <Form.Select
                            aria-label={`Update status for order ${orderId}`}
                            value={o.status || "Pending"}
                            disabled={isLocked}
                            onChange={(e) =>
                              updateStatus(orderId, e.target.value)
                            }
                          >
                            {ORDER_STATUSES.map((statusOption) => (
                              <option key={statusOption} value={statusOption}>
                                {statusOption}
                              </option>
                            ))}
                          </Form.Select>
                        </td>
                      </tr>
                    );
                  })}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan="6" className="text-center">
                        No orders found
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </div>
          </>
        )}
      </Container>
    </>
  );
}
