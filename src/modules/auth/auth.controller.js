const bcrypt = require("bcrypt");
const { PrismaClient } = require("@prisma/client");
const { signToken } = require("../../utils/jwt");

const prisma = new PrismaClient();

exports.register = async (req, res) => {
  const { email, password, name } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name,
    },
  });

  const token = signToken({ userId: user.id });

  res.status(201).json({ token, user });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

  const token = signToken({ userId: user.id });

  res.json({ token, user });
};
