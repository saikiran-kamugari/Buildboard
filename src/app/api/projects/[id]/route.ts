import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { projectSchema } from '@/lib/validations';

async function getProjectIfMember(projectId: string, userId: string) {
  return prisma.project.findFirst({
    where: {
      id: projectId,
      members: { some: { userId } },
    },
  });
}

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const project = await prisma.project.findFirst({
    where: {
      id: params.id,
      members: { some: { userId: session.user.id } },
    },
    include: {
      owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
      members: {
        include: {
          user: { select: { id: true, name: true, email: true, avatarUrl: true } },
        },
      },
      columns: {
        orderBy: { order: 'asc' },
        include: {
          tasks: {
            orderBy: { order: 'asc' },
            include: {
              assignee: { select: { id: true, name: true, avatarUrl: true } },
              creator: { select: { id: true, name: true } },
              labels: { include: { label: true } },
              subtasks: { orderBy: { order: 'asc' } },
              _count: { select: { comments: true, subtasks: true } },
            },
          },
        },
      },
      labels: { orderBy: { name: 'asc' } },
      _count: { select: { tasks: true } },
    },
  });

  if (!project) {
    return NextResponse.json({ message: 'Project not found' }, { status: 404 });
  }

  return NextResponse.json(project);
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const membership = await getProjectIfMember(params.id, session.user.id);
  if (!membership) {
    return NextResponse.json({ message: 'Project not found' }, { status: 404 });
  }

  try {
    const body = await req.json();
    const validated = projectSchema.parse(body);

    const project = await prisma.project.update({
      where: { id: params.id },
      data: validated,
      include: {
        owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
        _count: { select: { tasks: true } },
      },
    });

    return NextResponse.json(project);
  } catch (error: any) {
    if (error?.name === 'ZodError') {
      return NextResponse.json({ message: error.errors[0]?.message }, { status: 400 });
    }
    return NextResponse.json({ message: 'Something went wrong' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const project = await prisma.project.findFirst({
    where: { id: params.id, ownerId: session.user.id },
  });

  if (!project) {
    return NextResponse.json({ message: 'Only the owner can delete a project' }, { status: 403 });
  }

  await prisma.project.delete({ where: { id: params.id } });
  return new NextResponse(null, { status: 204 });
}
