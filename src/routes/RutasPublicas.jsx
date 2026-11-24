import { useContext } from "react";
import { Navigate } from "react-router-dom";
import Contexto from "../context/Contexto.jsx";

const RutasPublicas = ({ children }) => {
    const { usuario } = useContext(Contexto); //  Obtiene el usuario activo desde el contexto
    return !usuario ? children : <Navigate to="/home" replace />; // Evita abrir paginas publicas con una sesion activa
};

export default RutasPublicas; 