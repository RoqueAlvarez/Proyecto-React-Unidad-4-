import Contexto from "./Contexto";
import { useReducer } from "react";
import MiReducer from "./MiReducer";
import type from "./type";

const inicio = () => {
    const user = localStorage.getItem("usuario"); // Lee la sesion guardada al iniciar
    return {
        logged: !!user,
        usuario: user ? JSON.parse(user) : null
    }
}

const Provider = ({ children }) => {
    const [logeado, dispatch] = useReducer(MiReducer, {}, inicio); // Gestiona el estado global de autenticacion

    const login = (sesion) => {
        const action = {
            type: type.login,
            playload: sesion
        }
        localStorage.setItem('usuario', JSON.stringify(sesion)); // Guarda el usuario activo en el navegador
        dispatch(action);
    }

    const cerrar_sesion = () => {
        const action = {
            type: type.logout,
            playload: null
        }
        localStorage.removeItem('usuario'); // Borra la sesion persistida al cerrar
        dispatch(action);
    }

    return (
        <Contexto.Provider value={{ ...logeado, login, cerrar_sesion }}>
            {children}
        </Contexto.Provider>
    )
}

export default Provider;