'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { checkPermission } from "@/lib/permissions";

export async function updateService(id: string, data: any) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const payload = await getPayloadClient();
  const currentUser = await payload.findByID({
    collection: 'users',
    id: session.user.id,
    depth: 1,
  });

  if (!checkPermission(currentUser, 'catalog:services:update')) {
    throw new Error("Permission denied");
  }

  try {
    await payload.update({
      collection: 'services',
      id,
      data,
    });

    revalidatePath(`/webapp/services/${id}`);
    revalidatePath('/webapp/services');
    return { success: true };
  } catch (error) {
    console.error("Error updating service:", error);
    return { success: false, error: "Failed to update service" };
  }
}

export async function createService(data: any) {
    const session = await auth();
    if (!session?.user) {
      throw new Error("Unauthorized");
    }
  
    const payload = await getPayloadClient();
    const currentUser = await payload.findByID({
      collection: 'users',
      id: session.user.id,
      depth: 1,
    });
  
    if (!checkPermission(currentUser, 'catalog:services:create')) {
      throw new Error("Permission denied");
    }
  
    try {
      const newService = await payload.create({
        collection: 'services',
        data,
      });
  
      revalidatePath('/webapp/services');
      return { success: true, id: newService.id };
    } catch (error) {
      console.error("Error creating service:", error);
      return { success: false, error: "Failed to create service" };
    }
  }

export async function updateProduct(id: string, data: any) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const payload = await getPayloadClient();
  const currentUser = await payload.findByID({
    collection: 'users',
    id: session.user.id,
    depth: 1,
  });

  if (!checkPermission(currentUser, 'catalog:products:update')) {
    throw new Error("Permission denied");
  }

  try {
    await payload.update({
      collection: 'products',
      id,
      data,
    });

    revalidatePath(`/webapp/products/${id}`);
    revalidatePath('/webapp/products');
    return { success: true };
  } catch (error) {
    console.error("Error updating product:", error);
    return { success: false, error: "Failed to update product" };
  }
}

export async function createProduct(data: any) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const payload = await getPayloadClient();
  const currentUser = await payload.findByID({
    collection: 'users',
    id: session.user.id,
    depth: 1,
  });

  if (!checkPermission(currentUser, 'catalog:products:create')) {
    throw new Error("Permission denied");
  }

  try {
    const newProduct = await payload.create({
      collection: 'products',
      data,
    });

    revalidatePath('/webapp/products');
    return { success: true, id: newProduct.id };
  } catch (error) {
    console.error("Error creating product:", error);
    return { success: false, error: "Failed to create product" };
  }
}

export async function updateCategory(id: string, data: any) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const payload = await getPayloadClient();
  const currentUser = await payload.findByID({
    collection: 'users',
    id: session.user.id,
    depth: 1,
  });

  if (!checkPermission(currentUser, 'catalog:categories:update')) {
    throw new Error("Permission denied");
  }

  try {
    await payload.update({
      collection: 'categories',
      id,
      data,
    });

    revalidatePath(`/webapp/catalog/categories/${id}`);
    revalidatePath('/webapp/catalog/categories');
    return { success: true };
  } catch (error) {
    console.error("Error updating category:", error);
    return { success: false, error: "Failed to update category" };
  }
}

export async function createCategory(data: any) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const payload = await getPayloadClient();
  const currentUser = await payload.findByID({
    collection: 'users',
    id: session.user.id,
    depth: 1,
  });

  if (!checkPermission(currentUser, 'catalog:categories:create')) {
    throw new Error("Permission denied");
  }

  try {
    const newCategory = await payload.create({
      collection: 'categories',
      data,
    });

    revalidatePath('/webapp/catalog/categories');
    return { success: true, id: newCategory.id };
  } catch (error) {
    console.error("Error creating category:", error);
    return { success: false, error: "Failed to create category" };
  }
}

export async function getServicesList() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const payload = await getPayloadClient();
  
  try {
    const services = await payload.find({
      collection: 'services',
      limit: 1000,
      pagination: false,
      sort: 'name',
    });

    return services.docs.map((service: any) => ({
      id: service.id,
      name: service.name,
    }));
  } catch (error) {
    console.error("Error fetching services list:", error);
    return [];
  }
}

export async function getCategoriesList() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const payload = await getPayloadClient();
  
  try {
    const categories = await payload.find({
      collection: 'categories',
      limit: 1000,
      pagination: false,
      sort: 'title',
    });

    return categories.docs.map((category: any) => ({
      id: category.id,
      name: category.title,
    }));
  } catch (error) {
    console.error("Error fetching categories list:", error);
    return [];
  }
}
