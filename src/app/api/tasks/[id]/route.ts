import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const task = await prisma.task.findFirst({
    where: {
      id: params.id,
      project: { members: { some: { userId: session.user.id } } },
    },
    include: {
      assignee: { select: { id: true, name: true, avatarUrl: true } },
      creator: { select: { id: true, name: true } },
      labels: { include: { label: true } },
      subtasks: { orderBy: { order: 'asc' } },
      comments: {
        include: { author: { select: { id: true, name: true, avatarUrl: true } } },
        orderBy: { createdAt: 'desc' },
      },
      _count: { select: { comments: true, subtasks: true } },
    },
  });

  if (!task) {
    return NextResponse.json({ message: 'Task not found' }, { status: 404 });
  }

  return NextResponse.json(task);
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();

    const existing = await prisma.task.findFirst({
      where: {
        id: params.id,
        project: { members: { some: { userId: session.user.id } } },
      },
    });

    if (!existing) {
      return NextResponse.json({ message: 'Task not found' }, { status: 404 });
    }

    const task = await prisma.task.update({
      where: { id: params.id },
      data: {
        title: body.title,
        description: body.description,
        priority: body.priority,
        assigneeId: body.assigneeId || null,
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
      },
      include: {
        assignee: { select: { id: true, name: true, avatarUrl: true } },
        creator: { select: { id: true, name: true } },
        labels: { include: { label: true } },
        subtasks: { orderBy: { order: 'asc' } },
        _count: { select: { comments: true, subtasks: true } },
      },
    });

    return NextResponse.json(task);
  } catch (error) {
    console.error('Update task error:', error);
    return NextResponse.json({ message: 'Something went wrong' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const task = await prisma.task.findFirst({
    where: {
      id: params.id,
      project: { members: { some: { userId: session.user.id } } },
    },
  });

  if (!task) {
    return NextResponse.json({ message: 'Task not found' }, { status: 404 });
  }

  await prisma.task.delete({ where: { id: params.id } });
  return new NextResponse(null, { status: 204 });
}
