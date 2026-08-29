type ToastContent = {
  title: string
  description: string
}

export const crudToast = {
  created(entity: string, name: string): ToastContent {
    return {
      title: `${entity} created`,
      description: `"${name}" has been created successfully.`,
    }
  },
  updated(entity: string, name: string): ToastContent {
    return {
      title: `${entity} updated`,
      description: `"${name}" has been updated successfully.`,
    }
  },
  deleted(entity: string, name: string): ToastContent {
    return {
      title: `${entity} deleted`,
      description: `"${name}" has been removed.`,
    }
  },
}
