import api from "./api";
import type { Service, ServiceQuery, ServiceType, ServicesPage } from "../types/api";

const base = (organizationId: string, projectId: string) =>
  `/api/organizations/${organizationId}/projects/${projectId}/services`;

export const getServices = async (
  organizationId: string,
  projectId: string,
  query: ServiceQuery
): Promise<ServicesPage> => {
  const { data } = await api.get<ServicesPage>(base(organizationId, projectId), {
    params: query,
  });
  return data;
};

export const createService = async (
  organizationId: string,
  projectId: string,
  input: { name: string; type: ServiceType; description?: string }
): Promise<Service> => {
  const { data } = await api.post<{ service: Service }>(
    base(organizationId, projectId),
    input
  );
  return data.service;
};

export const deleteService = async (
  organizationId: string,
  projectId: string,
  serviceId: string
): Promise<void> => {
  await api.delete(`${base(organizationId, projectId)}/${serviceId}`);
};

export const updateService = async (
  organizationId: string,
  projectId: string,
  serviceId: string,
  input: { name: string; type: ServiceType; description: string }
): Promise<Service> => {
  const { data } = await api.patch<{ service: Service }>(
    `${base(organizationId, projectId)}/${serviceId}`,
    input
  );
  return data.service;
};

export const getService = async (
  organizationId: string,
  projectId: string,
  serviceId: string
): Promise<Service> => {
  const { data } = await api.get<{ service: Service }>(
    `${base(organizationId, projectId)}/${serviceId}`
  );
  return data.service;
};