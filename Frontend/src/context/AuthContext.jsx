import { createContext, useState, useContext, useEffect } from "react";
import { registerRequest, loginRequest, verifyTokenRequest } from "../api/auth.api";

// 1. Crear el contexto
export const AuthContext = createContext();

// 2. Hook personalizado
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider");
  }
  return context;
};

// 3. Provider
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);

  const signup = async (user) => {
    try {
      const res = await registerRequest(user);
      console.log("Registro exitoso:", res.data);
      setUser(res.data);
      setIsAuthenticated(true);
    } catch (error) {
      console.error("Error en registro:", error);

      let errorMsg = ["Error desconocido al registrarse"];

      if (error.response) {
        if (error.response.data) {
          if (Array.isArray(error.response.data)) {
            errorMsg = error.response.data;
          } else if (error.response.data.detail) {
            errorMsg = [error.response.data.detail];
          } else if (error.response.data.message) {
            errorMsg = [error.response.data.message];
          }
        }
      }
      setErrors(errorMsg);
    }
  };

  const signin = async (userCredentials) => {
    try {
      const formData = new FormData();
      formData.append('username', userCredentials.email);
      formData.append('password', userCredentials.password);

      // 1. Obtener el Token
      const res = await loginRequest(formData);
      const { access_token } = res.data;

      // Guardar token inmediatamente
      localStorage.setItem("token", access_token);

      // 2. Pedir los datos del usuario con el rol
      const resMe = await verifyTokenRequest();

      console.log("Datos cargados (incluyendo rol):", resMe.data);

      // 3. Actualizar estado
      setUser(resMe.data);
      setIsAuthenticated(true);

      return resMe.data;

    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.detail || "Error al iniciar sesión";
      setErrors([errorMsg]);
      localStorage.removeItem("token");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setIsAuthenticated(false);
    setUser(null);
  };

  // Limpiar errores a los 5 segundos
  useEffect(() => {
    if (errors.length > 0) {
      const timer = setTimeout(() => setErrors([]), 5000);
      return () => clearTimeout(timer);
    }
  }, [errors]);

  // Verificar sesión al cargar la aplicación
  useEffect(() => {
    async function checkLogin() {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await verifyTokenRequest();
        setUser(res.data);
        setIsAuthenticated(true);
      } catch (error) {
        console.log("Token inválido o expirado");
        localStorage.removeItem("token");
      } finally {
        setLoading(false);
      }
    }
    checkLogin();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        signup,
        signin,
        logout,
        loading,
        user,
        isAuthenticated,
        errors,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};