import { useContext } from "react";
import { BrowserRouter as Router,
         Route,
         Routes,
         Navigate } from "react-router-dom";
import { AuthProvider, AuthContext } from "./AuthContext";
import Layout from "./components/layout";

import Login from "./pages/login/index";
import Home from "./pages/home";
import CustomersPosition from "./pages/customers/customersPosition"
import CustomersOrders from "./pages/customers/customersOrders"
import InventoryPosition from "./pages/supplies/inventoryPosition";
import TruckLoading from "./pages/expedition/truckLoading";

const AppRoutes = () => {
  const Private = ({children}) => {
    const { authenticated, loading } = useContext(AuthContext);

    if(loading){
      return <div className="loading">Carregando...</div>
    }

    if(!authenticated){
      return <Navigate to="/login" />
    } 
    
    return children;
  }

  return (
    <Router>
      <AuthProvider>
      <Routes>
        <Route exact path="/login" element={<Login />} />
        <Route exact path="/" element={
          <Private>
            <Layout>
              <Home />
            </Layout>
          </Private>
        } />

        <Route exact path="/customersPosition" element={
          <Private>
            <Layout>
              <CustomersPosition />
            </Layout>
          </Private>
        } /> 

        <Route exact path="/customersOrders" element={
          <Private>
            <Layout>
              <CustomersOrders />
            </Layout>
          </Private>
        } />         

        <Route exact path="/inventoryPosition" element={
          <Private>
            <Layout>
              <InventoryPosition />
            </Layout>
          </Private>
        } />  

        <Route exact path="/truckLoading" element={
          <Private>
            <Layout>
              <TruckLoading />
            </Layout>
          </Private>
        } />

      </Routes>
      </AuthProvider>      
    </Router>
  );
}

export default AppRoutes;