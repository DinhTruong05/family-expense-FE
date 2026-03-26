import axiosClient from "./axiosClient";

export const reportApi = {
  getMonthly: async (year, month) => {
    const res = await axiosClient.get(
      `/reports/monthly?year=${year}&month=${month}`,
    );
    return res.data;
  },
};
