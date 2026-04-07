import axiosClient from "./axiosClient";

export const categoryApi = {
  getAll: async () => {
    const res = await axiosClient.get("/categories");
    return res.data;
  },

  create: async (data) => {
    const res = await axiosClient.post("/categories", data);
    return res.data;
  },
};
