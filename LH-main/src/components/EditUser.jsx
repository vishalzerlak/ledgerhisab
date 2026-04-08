import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const EditUser = () => {

  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState({
    id: "",
    username: "",
    role: ""
  });

  const BASE_URL = "https://ledgerhisabapi.zerlak.com/api/v1//settings/users";

  // Get user data
  const getUser = async () => {

    const response = await fetch(`${BASE_URL}/getById/${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      }
    });

    const data = await response.json();

    setUser(data);
  };

  useEffect(() => {
    getUser();
  }, []);

  // Update user
  const updateUser = async (e) => {

    e.preventDefault();

    await fetch(`${BASE_URL}/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`
      },
      body: JSON.stringify(user)
    });

    navigate("/dashboard/view-user");
  };

  return (

    <div>

      <h2>Edit User</h2>

      <form onSubmit={updateUser}>

        <input
          type="text"
          value={user.username}
          onChange={(e) =>
            setUser({ ...user, username: e.target.value })
          }
        />

        <select
          value={user.role}
          onChange={(e) =>
            setUser({ ...user, role: e.target.value })
          }
        >
          <option value="ADMIN">ADMIN</option>
          <option value="USER">EMPLOYEE</option>
        </select>

        <button type="submit">
          Update
        </button>

      </form>

    </div>
  );
};

export default EditUser;