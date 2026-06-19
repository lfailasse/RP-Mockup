import Axios from 'axios';
import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import secureLocalStorage from 'react-secure-storage';
import { AuthContext } from '../../Components/Contexts/AuthContext';
import './Login.css';


export const Login = () => {

    const { setTestAuth, setUserData } = useContext(AuthContext)

    const [Error, setError] = useState(false)

    const [Login, setLogin] = useState({
        name: '',
        role: '',
        department: '',
        project: ''
    })

    const navigate = useNavigate();

    function data(e) {
        const data = { ...Login }
        data[e.target.id] = e.target.value
        setLogin(data)
    }

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {
            const response = await Axios.post('/api/user/login', {username: Login.username, password: Login.password})
            if(response?.data.token !== ""){
                Login.name = response?.data.name
                Login.role = response?.data.role
                Login.department = response?.data.department
                Login.project = response?.data.project
                setUserData(Login)
                secureLocalStorage.setItem("user", JSON.stringify(Login))
                secureLocalStorage.setItem("logged", true)
                secureLocalStorage.setItem("token", response?.data.token)
                secureLocalStorage.setItem("refresh", response?.data.RefreshToken)
                setTestAuth(true)
                navigate("/")
            } else {
                setError(true)
            }
        } catch (error) {
            setError(true)
        }
    }

    return (
        <div className='div_login_page'>
            <div className='div_login_card'>
                <div className='div_login_logo'>
                    <img src="../../../assets/logo.png" height={72} alt="logo" />
                </div>
                <form className="login_form" onSubmit={(e) => { handleSubmit(e) }}>
                    <label className='login_label'>Usuário</label>
                    <input className='login_input' id="username" onChange={(e) => { data(e); setError(null) }} type="text" placeholder="Insira seu usuário" required />
                    <label className='login_label'>Senha</label>
                    <input className='login_input' id="password" onChange={(e) => { data(e); setError(null) }} type="password" placeholder="Insira sua senha" required />
                    {Error && <span className='login_error'>Usuário ou senha incorretos</span>}
                    <input className='login_submit' type="submit" value="Entrar" />
                </form>
            </div>
        </div>
    )
}