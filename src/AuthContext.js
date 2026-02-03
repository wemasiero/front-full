import { createContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { userLoginParams } from "./services/api";
import CryptoJS from "crypto-js";

export const AuthContext = createContext();
const secretKey = "eRPwEBaPI"; 

export const encryptText = (text) => {
  return CryptoJS.AES.encrypt(text, secretKey).toString();
};

export const decryptText = (cipherText) => {
  const bytes = CryptoJS.AES.decrypt(cipherText, secretKey);
  return bytes.toString(CryptoJS.enc.Utf8);
};

export const AuthProvider = ({ children }) => {
  const [ username, setUsername ] = useState(null);
  const [ password, setPassword ] = useState(null);
  const [ codEmpresa, setCodEmpresa ] = useState(null);
  const [ codFilial, setCodFilial ] = useState(null);  
  const [ codRepresentante, setCodRepresentante ] = useState(null);  
  const [ loading, setLoading ] = useState(true);  
  const navigate = useNavigate(); 

  useEffect(() => {
    if(localStorage.getItem('ewa_codEmpresa')){
      setCodEmpresa(localStorage.getItem('ewa_codEmpresa'))
      setCodFilial(localStorage.getItem('ewa_codFilial'))
      setCodRepresentante(localStorage.getItem('ewa_codRepresentante'))
    }     
        
    setLoading(false);
  },[]);    

  const login = async (username, password) => {
    try {
      const responseUserParams = await userLoginParams(username, password);

      if(!responseUserParams?.codEmp) {
        toast('CREDENCIAIS INVÁLIDAS!');
      }
      else {
        setUsername(username);
        setPassword(password);

        console.log(responseUserParams);

        localStorage.setItem("ewa_codEmpresa", responseUserParams.codEmp);
        localStorage.setItem("ewa_codFilial", responseUserParams.codFil);
        localStorage.setItem("ewa_codRepresentante", responseUserParams.codRep);        
        navigate("/customersPosition");
      }
      
    } catch (error) {
      toast("Erro durante login:", error);
    } finally {
      toast("Processo de login concluído");
    }
  };

  const logout = () => {
    setUsername(null);
    setPassword(null);
    navigate("/");
  };

  return (
    <AuthContext.Provider value={{ authenticated : !!username, loading, username, password, login, logout, decryptText }}>
      {children}
    </AuthContext.Provider>
  );
};
