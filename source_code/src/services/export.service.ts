import { v4 as uuidv4 } from 'uuid';

const jobs = new Map();

export const createJob = (payload: any) => {

  const exportId = uuidv4();

  jobs.set(exportId, {
    exportId,
    status: 'pending',
    ...payload,
  });

  return jobs.get(exportId);
};

export const getJob = (id: string) => {
  return jobs.get(id);
};