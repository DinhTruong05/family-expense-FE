import axiosClient from "./axiosClient";

export const transactionApi = {
  getAll: async () => {
    const res = await axiosClient.get("/transactions");
    return res.data;
  },

  create: async (data) => {
    const res = await axiosClient.post("/transactions", data);
    return res.data;
  },

  delete: async (id) => {
    const res = await axiosClient.delete(`/transactions/${id}`);
    return res.data;
  },
};
