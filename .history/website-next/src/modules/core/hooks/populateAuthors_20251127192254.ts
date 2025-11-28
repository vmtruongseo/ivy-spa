import { CollectionBeforeChangeHook } from 'payload';

export const populateAuthors: CollectionBeforeChangeHook = async ({
  data,
  req,
  operation,
}) => {
  if (operation === 'create') {
    if (req.user) {
      data.createdBy = req.user.id;
      data.updatedBy = req.user.id;
    }
  }

  if (operation === 'update') {
    if (req.user) {
      data.updatedBy = req.user.id;
    }
  }

  return data;
};
