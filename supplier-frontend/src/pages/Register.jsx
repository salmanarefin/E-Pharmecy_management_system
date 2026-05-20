import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      await API.post("/auth/register", {
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        role: "supplier",
      });

      alert("Supplier Registration Successful");

      navigate("/");
    } catch (error) {
      console.log(error);

      alert(
        error.response?.data?.message ||
          "Registration Failed"
      );
    }
  };

  return (
    <div className="auth-page">

      <button
        type="button"
        className="supplierHomeBtn"
        onClick={() => {
          window.location.href = "http://localhost:5175";
        }}
      >
        Home
      </button>

      <form className="auth-card" onSubmit={handleRegister}>

        <h2 className="auth-title">
          Supplier Register
        </h2>

        <input
          type="text"
          name="fullName"
          placeholder="Full Name"
          value={formData.fullName}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        <button
          type="submit"
          className="auth-btn"
        >
          Register
        </button>

        <div className="auth-links">
          <Link to="/">
            Already have an account? Login
          </Link>
        </div>

      </form>
    </div>
  );
}

export default Register;