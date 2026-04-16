import { PrismaClient, Priority, Role } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create demo user
  const password = await hash('demo1234', 12);

  const user = await prisma.user.upsert({
    where: { email: 'demo@taskflow.dev' },
    update: {},
    create: {
      name: 'Demo User',
      email: 'demo@taskflow.dev',
      hashedPassword: password,
    },
  });

  // Create a sample project
  const project = await prisma.project.create({
    data: {
      name: 'Website Redesign',
      description: 'Complete overhaul of the company website with new branding',
      color: '#4c6ef5',
      icon: 'globe',
      ownerId: user.id,
      members: {
        create: { userId: user.id, role: Role.OWNER },
      },
      labels: {
        createMany: {
          data: [
            { name: 'Bug', color: '#fa5252' },
            { name: 'Feature', color: '#4c6ef5' },
            { name: 'Design', color: '#be4bdb' },
            { name: 'Docs', color: '#40c057' },
            { name: 'Urgent', color: '#fd7e14' },
          ],
        },
      },
      columns: {
        createMany: {
          data: [
            { name: 'Backlog', order: 0, color: '#868e96' },
            { name: 'To Do', order: 1, color: '#4c6ef5' },
            { name: 'In Progress', order: 2, color: '#fab005' },
            { name: 'Review', order: 3, color: '#be4bdb' },
            { name: 'Done', order: 4, color: '#40c057' },
          ],
        },
      },
    },
  });

  const columns = await prisma.column.findMany({
    where: { projectId: project.id },
    orderBy: { order: 'asc' },
  });

  // Add sample tasks
  const tasks = [
    { title: 'Design system audit', description: 'Review existing components and identify gaps', priority: Priority.HIGH, columnIdx: 0 },
    { title: 'User research interviews', description: 'Conduct 10 user interviews for feedback', priority: Priority.MEDIUM, columnIdx: 0 },
    { title: 'Set up CI/CD pipeline', description: 'Configure GitHub Actions for automated testing and deployment', priority: Priority.HIGH, columnIdx: 1 },
    { title: 'Create wireframes', description: 'Low-fidelity wireframes for all major pages', priority: Priority.URGENT, columnIdx: 1 },
    { title: 'Homepage hero section', description: 'Design and implement the new hero section with animations', priority: Priority.HIGH, columnIdx: 2 },
    { title: 'API integration layer', description: 'Build the data fetching layer with React Query', priority: Priority.MEDIUM, columnIdx: 2 },
    { title: 'Navigation component', description: 'Responsive navbar with mobile menu', priority: Priority.MEDIUM, columnIdx: 3 },
    { title: 'Project setup', description: 'Initialize Next.js with TypeScript, Tailwind, and Prisma', priority: Priority.LOW, columnIdx: 4 },
  ];

  for (let i = 0; i < tasks.length; i++) {
    const t = tasks[i];
    await prisma.task.create({
      data: {
        title: t.title,
        description: t.description,
        priority: t.priority,
        order: i,
        columnId: columns[t.columnIdx].id,
        projectId: project.id,
        creatorId: user.id,
        assigneeId: user.id,
      },
    });
  }

  // Create a second project
  await prisma.project.create({
    data: {
      name: 'Mobile App MVP',
      description: 'React Native mobile app for task management on the go',
      color: '#be4bdb',
      icon: 'smartphone',
      ownerId: user.id,
      members: {
        create: { userId: user.id, role: Role.OWNER },
      },
      columns: {
        createMany: {
          data: [
            { name: 'Backlog', order: 0, color: '#868e96' },
            { name: 'To Do', order: 1, color: '#4c6ef5' },
            { name: 'In Progress', order: 2, color: '#fab005' },
            { name: 'Done', order: 3, color: '#40c057' },
          ],
        },
      },
    },
  });

  console.log('✅ Database seeded successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
