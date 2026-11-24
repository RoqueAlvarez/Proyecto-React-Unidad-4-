import { useContext } from "react";
import { Navigate } from "react-router-dom";
import Contexto from "../context/Contexto.jsx";

const RutasPrivadas = ({ children }) => { // Recibe como children la vista o componente que se desea proteger
    const { usuario } = useContext(Contexto); //  Obtiene el usuario activo desde el contexto
    return usuario ? children : <Navigate to="/login" replace />; // Redirige al login si no hay sesion iniciada
};

export default RutasPrivadas;