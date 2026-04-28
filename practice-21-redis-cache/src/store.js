const now = () => new Date().toISOString();

let nextUserId = 3;
let nextProductId = 3;

const users = [
  {
    id: 1,
    first_name: 'Ivan',
    last_name: 'Petrov',
    age: 25,
    created_at: now(),
    updated_at: now(),
  },
  {
    id: 2,
    first_name: 'Anna',
    last_name: 'Ivanova',
    age: 22,
    created_at: now(),
    updated_at: now(),
  },
];

const products = [
  {
    id: 1,
    title: 'Keyboard',
    price: 3500,
    stock: 12,
    created_at: now(),
    updated_at: now(),
  },
  {
    id: 2,
    title: 'Mouse',
    price: 1800,
    stock: 24,
    created_at: now(),
    updated_at: now(),
  },
];

function listUsers() {
  return users;
}

function findUser(id) {
  return users.find((user) => user.id === Number(id));
}

function createUser(data) {
  const user = {
    id: nextUserId,
    first_name: data.first_name.trim(),
    last_name: data.last_name.trim(),
    age: data.age,
    created_at: now(),
    updated_at: now(),
  };

  nextUserId += 1;
  users.push(user);
  return user;
}

function updateUser(id, data) {
  const user = findUser(id);

  if (!user) {
    return null;
  }

  if (data.first_name !== undefined) {
    user.first_name = data.first_name.trim();
  }

  if (data.last_name !== undefined) {
    user.last_name = data.last_name.trim();
  }

  if (data.age !== undefined) {
    user.age = data.age;
  }

  user.updated_at = now();
  return user;
}

function deleteUser(id) {
  const index = users.findIndex((user) => user.id === Number(id));

  if (index === -1) {
    return null;
  }

  const [deletedUser] = users.splice(index, 1);
  return deletedUser;
}

function listProducts() {
  return products;
}

function findProduct(id) {
  return products.find((product) => product.id === Number(id));
}

function createProduct(data) {
  const product = {
    id: nextProductId,
    title: data.title.trim(),
    price: data.price,
    stock: data.stock,
    created_at: now(),
    updated_at: now(),
  };

  nextProductId += 1;
  products.push(product);
  return product;
}

function updateProduct(id, data) {
  const product = findProduct(id);

  if (!product) {
    return null;
  }

  if (data.title !== undefined) {
    product.title = data.title.trim();
  }

  if (data.price !== undefined) {
    product.price = data.price;
  }

  if (data.stock !== undefined) {
    product.stock = data.stock;
  }

  product.updated_at = now();
  return product;
}

function deleteProduct(id) {
  const index = products.findIndex((product) => product.id === Number(id));

  if (index === -1) {
    return null;
  }

  const [deletedProduct] = products.splice(index, 1);
  return deletedProduct;
}

module.exports = {
  listUsers,
  findUser,
  createUser,
  updateUser,
  deleteUser,
  listProducts,
  findProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};
