import axios from "axios";
import { toast } from "sonner";

let apiUrl = 0;

if (process.env.NODE_ENV === "development") {
  apiUrl = "http://erp.plumatex.com.br:8080/Api";
} else if (process.env.NODE_ENV === "production") {
  apiUrl = "http://erp.plumatex.com.br:8080/Api";
}

const api = axios.create({
  baseURL: apiUrl,
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Access-Control-Allow-Origin': '*'
  }
});

export const userLoginParams = async (username, password) => {
  try {
    const response = await api.post(
      `/Login`,
      {},
      { params: { username, password } }
    );

    return response.data;
  } catch (error) {
    toast("Erro ao conectar à API");
  }
};

export const getClientes = async (
  username,
  password,
  codEmpresa,
  codFilial,
  limitePagina,
  numCgcCpf
) => {
  try {
    const response = await api.post(
      `/GetClientes`,
      {},
      {
        params: {
          username,
          password,
          codEmpresa,
          codFilial,
          limitePagina,
          numCgcCpf,
        },
      }
    );

    return response.data;
  } catch (error) {
    toast("Erro ao conectar à API");
  }
};

export const getEstoques = async (
  username,
  password,
  codEmpresa,
  codProduto,
  codDerivacao,
  codDeposito,
  ignLote
) => {
  console.log('Initiating getEstoques API call with params:', {
    username,
    codEmpresa,
    codProduto,
    codDerivacao,
    codDeposito,
    ignLote
  });

  try {
    const response = await api.post(
      `/GetEstoques`,
      {},
      {
        params: {
          username,
          password,
          codEmpresa,
          codProduto,
          codDerivacao,
          codDeposito,
          ignLote,
        },
      }
    );

    console.log('API Response:', response);
    if (!response.data) {
      console.error('Empty response data from API');
    }
    return response.data;
  } catch (error) {
    console.error('API Call Failed:', {
      error: error.message,
      config: error.config,
      response: error.response
    });
    toast("Erro ao conectar à API");
    throw error;
  }
};

export const GetAnaliseCreditoDB = async (codEmpresa, codFilial, numPedido) => {
  try {
    const response = await api.get(`/GetAnaliseCreditoDB`, {
      params: { codEmpresa, codFilial, numPedido }
    });
    return response.data;
  } catch (error) {
    toast.error('Erro ao consultar análise de crédito!');
    throw error;
  }
};

export const GetViewExpedicaoDB = async (codEmpresa, codFilial, numPedido) => {
  try {
    const response = await api.get(`/GetViewExpedicaoDB`, {
      params: { codEmpresa, codFilial, numPedido }
    });
    return response.data;
  } catch (error) {
    toast.error('Erro ao consultar o pedido!');
    throw error;
  }
};

export const postLeituraExpedicaoDB = async (
  codEmpresa,
  codFilial,
  numPedido,
  codBarras
) => {
  try {
    const response = await api.post(
      `/PostLeituraExpedicaoDB`,
      {},
      {
        params: {
          codEmpresa,
          codFilial,
          numPedido,
          codBarras,
        },
      }
    );

    return response.data;
  } catch (error) {
    toast("Erro ao conectar à API");
  }
};

export const getTitulosDB = async (codEmpresa, codFilial, numCNPJ, codGrupo) => {
  try {
    const response = await api.get(`/GetTitulosDB`, {
      params: { codEmpresa, codFilial, numCNPJ, codGrupo }
    });
    return response.data;
  } catch (error) {
    toast.error('Erro ao consultar títulos do grupo');
    throw error;
  }
};

export const getPedidosDB = async (codEmpresa, numCNPJ) => {
  try {
    console.log('Chamando API GetPedidosDB com params:', { codEmpresa, numCNPJ });
    const response = await api.get(`/GetPedidosDB`, {
      params: { codEmpresa, numCNPJ }
    });
    console.log('Resposta da API GetPedidosDB:', response);
    return response.data;
  } catch (error) {
    console.error('Erro na API GetPedidosDB:', error);
    toast.error('Erro ao consultar pedidos');
    throw error;
  }
};

export const GetAcompanhamentoPedidosDB = async (codEmpresa, 
                                                 codFilial,
                                                 dataBase,
                                                 codRepresentante,
                                                 cnpjCliente,
                                                 nomeCliente,
                                                 codGrupo) => {
  try {
    const response = await api.get(`/GetAcompanhamentoPedidosDB`, {
      params: { codEmpresa, 
                codFilial,
                dataBase,
                codRepresentante,
                cnpjCliente,
                nomeCliente,
                codGrupo }
    });
    return response.data;
  } catch (error) {
    toast.error('Erro ao consultar pedidos do cliente!');
    throw error;
  }
};

export default api;