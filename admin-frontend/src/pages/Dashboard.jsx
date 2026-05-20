import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function Dashboard() {
  const navigate = useNavigate();

  const [showSupplierList, setShowSupplierList] = useState(false);
  const [showOrderList, setShowOrderList] = useState(false);

  const [medicines, setMedicines] = useState([]);
  const [registeredSuppliers, setRegisteredSuppliers] = useState([]);
  const [orders, setOrders] = useState([]);

  const [search, setSearch] = useState("");
  const [editingMedicineId, setEditingMedicineId] = useState(null);

  const [supplierForm, setSupplierForm] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const [medicineForm, setMedicineForm] = useState({
    name: "",
    category: "",
    price: "",
    quantity: "",
    expiryDate: "",
    image: null,
  });

  const getImageSrc = (imagePath) => {
    if (!imagePath) return "";
    if (imagePath.startsWith("http")) return imagePath;
    return `http://localhost:3000${imagePath}`;
  };

  const fetchData = async () => {
    try {
      const medRes = await API.get("/medicines");
      setMedicines(medRes.data);

      const regSupRes = await API.get("/users/suppliers");
      setRegisteredSuppliers(regSupRes.data);

      const orderRes = await API.get("/orders/admin/all");
      setOrders(orderRes.data);
    } catch (error) {
      console.log(error.response?.data || error.message);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const addSupplier = async (e) => {
    e.preventDefault();

    try {
      await API.post("/users/suppliers", {
        fullName: supplierForm.fullName,
        email: supplierForm.email,
        password: supplierForm.password,
      });

      alert("Supplier Account Created");

      setSupplierForm({
        fullName: "",
        email: "",
        password: "",
      });

      fetchData();
      setShowSupplierList(true);
    } catch (error) {
      alert(error.response?.data?.message || "Supplier add failed");
    }
  };

  const deleteRegisteredSupplier = async (id) => {
    if (!window.confirm("Are you sure you want to remove this supplier?")) {
      return;
    }

    try {
      await API.delete(`/users/suppliers/${id}`);

      alert("Supplier removed successfully");

      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || "Supplier remove failed");
    }
  };

  const saveMedicine = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();

      formData.append("name", medicineForm.name);
      formData.append("category", medicineForm.category);
      formData.append("price", medicineForm.price);
      formData.append("quantity", medicineForm.quantity);
      formData.append("expiryDate", medicineForm.expiryDate);

      if (medicineForm.image) {
        formData.append("image", medicineForm.image);
      }

      if (editingMedicineId) {
        await API.patch(`/medicines/${editingMedicineId}`, formData);
        alert("Medicine Updated");
      } else {
        await API.post("/medicines", formData);
        alert("Medicine Added");
      }

      setMedicineForm({
        name: "",
        category: "",
        price: "",
        quantity: "",
        expiryDate: "",
        image: null,
      });

      setEditingMedicineId(null);
      e.target.reset();
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || "Medicine add/update failed");
    }
  };

  const startEditMedicine = (medicine) => {
    setEditingMedicineId(medicine.id);

    setMedicineForm({
      name: medicine.name,
      category: medicine.category,
      price: medicine.price,
      quantity: medicine.quantity,
      expiryDate: medicine.expiryDate,
      image: null,
    });
  };

  const cancelEdit = () => {
    setEditingMedicineId(null);

    setMedicineForm({
      name: "",
      category: "",
      price: "",
      quantity: "",
      expiryDate: "",
      image: null,
    });
  };

  const deleteMedicine = async (id) => {
    if (!window.confirm("Are you sure you want to delete this medicine?")) {
      return;
    }

    try {
      await API.delete(`/medicines/${id}`);
      alert("Medicine Deleted");
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || "Delete failed");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const lowStockCount = medicines.filter(
    (medicine) => Number(medicine.quantity) <= 10
  ).length;

  const filteredMedicines = medicines.filter((medicine) =>
    medicine.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="dashboard">
      <div className="dashboard-top">
        <h1 className="dashboard-title">E-Pharmacy Admin </h1>

        <div className="top-buttons">
          <button
            type="button"
            onClick={() => setShowSupplierList(!showSupplierList)}
            className="supplier-btn"
          >
            Supplier List
          </button>

          <button
            type="button"
            onClick={() => setShowOrderList(!showOrderList)}
            className="supplier-btn"
          >
            Order List
          </button>

          <button
            type="button"
            onClick={() => navigate("/change-password")}
            className="password-btn"
          >
            Change Password
          </button>

          <button type="button" onClick={logout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>

      {showSupplierList && (
        <div className="table-card">
          <h2>Supplier Account List</h2>

          {registeredSuppliers.length === 0 ? (
            <p className="empty-text">No supplier account found.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Supplier Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {registeredSuppliers.map((supplier) => (
                  <tr key={supplier.id}>
                    <td>{supplier.id}</td>
                    <td>{supplier.fullName}</td>
                    <td>{supplier.email}</td>
                    <td>{supplier.role}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => deleteRegisteredSupplier(supplier.id)}
                        className="delete-btn"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {showOrderList && (
        <div className="table-card">
          <h2>Customer Order List</h2>

          {orders.length === 0 ? (
            <p className="empty-text">No customer order found.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Medicine</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Total</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{order.user?.fullName || "N/A"}</td>
                    <td>{order.user?.email || "N/A"}</td>
                    <td>{order.medicine?.name || "N/A"}</td>
                    <td>{order.medicine?.price || 0}</td>
                    <td>{order.quantity}</td>
                    <td>
                      {Number(order.medicine?.price || 0) *
                        Number(order.quantity || 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <h2>Total Medicines</h2>
          <p>{medicines.length}</p>
        </div>

        <div className="stat-card">
          <h2>Total Suppliers</h2>
          <p>{registeredSuppliers.length}</p>
        </div>

        <div className="stat-card">
          <h2>Low Stock</h2>
          <p className="low-stock">{lowStockCount}</p>
        </div>
      </div>

      <div className="forms-grid">
        <form onSubmit={addSupplier} className="form-card">
          <h2>Add Supplier Account</h2>

          <input
            type="text"
            placeholder="Supplier Name"
            value={supplierForm.fullName}
            onChange={(e) =>
              setSupplierForm({
                ...supplierForm,
                fullName: e.target.value,
              })
            }
            required
          />

          <input
            type="email"
            placeholder="Supplier Email"
            value={supplierForm.email}
            onChange={(e) =>
              setSupplierForm({
                ...supplierForm,
                email: e.target.value,
              })
            }
            required
          />

          <input
            type="password"
            placeholder="Supplier Password"
            value={supplierForm.password}
            onChange={(e) =>
              setSupplierForm({
                ...supplierForm,
                password: e.target.value,
              })
            }
            required
          />

          <button type="submit" className="add-supplier-btn">
            Add Supplier
          </button>
        </form>

        <form onSubmit={saveMedicine} className="form-card">
          <h2>{editingMedicineId ? "Update Medicine" : "Add Medicine"}</h2>

          <input
            type="text"
            placeholder="Medicine Name"
            value={medicineForm.name}
            onChange={(e) =>
              setMedicineForm({
                ...medicineForm,
                name: e.target.value,
              })
            }
            required
          />

          <input
            type="text"
            placeholder="Category"
            value={medicineForm.category}
            onChange={(e) =>
              setMedicineForm({
                ...medicineForm,
                category: e.target.value,
              })
            }
            required
          />

          <input
            type="file"
            accept="image/*"
            onChange={(e) =>
              setMedicineForm({
                ...medicineForm,
                image: e.target.files[0],
              })
            }
          />

          <input
            type="number"
            placeholder="Price"
            value={medicineForm.price}
            onChange={(e) =>
              setMedicineForm({
                ...medicineForm,
                price: e.target.value,
              })
            }
            required
          />

          <input
            type="number"
            placeholder="Quantity"
            value={medicineForm.quantity}
            onChange={(e) =>
              setMedicineForm({
                ...medicineForm,
                quantity: e.target.value,
              })
            }
            required
          />

          <input
            type="date"
            value={medicineForm.expiryDate}
            onChange={(e) =>
              setMedicineForm({
                ...medicineForm,
                expiryDate: e.target.value,
              })
            }
            required
          />

          <button type="submit" className="add-medicine-btn">
            {editingMedicineId ? "Update Medicine" : "Add Medicine"}
          </button>

          {editingMedicineId && (
            <button type="button" onClick={cancelEdit} className="cancel-btn">
              Cancel Edit
            </button>
          )}
        </form>
      </div>

      <div className="table-card">
        <h2>Medicine List</h2>

        <input
          type="text"
          placeholder="Search Medicine..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />

        {filteredMedicines.length === 0 ? (
          <p className="empty-text">No medicines found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Expiry</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredMedicines.map((medicine) => (
                <tr key={medicine.id}>
                  <td>
                    {medicine.imageUrl ? (
                      <img
                        src={getImageSrc(medicine.imageUrl)}
                        alt={medicine.name}
                        className="medicine-img"
                        style={{
                          width: "70px",
                          height: "70px",
                          objectFit: "cover",
                        }}
                      />
                    ) : (
                      "No Image"
                    )}
                  </td>

                  <td>{medicine.name}</td>
                  <td>{medicine.category}</td>
                  <td>{medicine.price}</td>
                  <td>{medicine.quantity}</td>
                  <td>{medicine.expiryDate}</td>

                  <td>
                    <button
                      type="button"
                      onClick={() => startEditMedicine(medicine)}
                      className="edit-btn"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteMedicine(medicine.id)}
                      className="delete-btn"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Dashboard;