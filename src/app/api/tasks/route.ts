import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { taskSchema, taskMoveSchema } from '@/lib/validations';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const validated = taskSchema.parse(body);

    // Verify column exists and user has access
    const column = await prisma.column.findFirst({
      where: {
        id: validated.columnId,
        project: { members: { some: { userId: session.user.id } } },
      },
    });

    if (!column) {
      return NextResponse.json({ message: 'Column not found' }, { status: 404 });
    }

    // Get the next order value
    const lastTask = await prisma.task.findFirst({
      where: { columnId: validated.columnId },
      orderBy: { order: 'desc' },
    });

    const task = await prisma.task.create({
      data: {
        title: validated.title,
        description: validated.description || null,
        priority: validated.priority,
        order: (lastTask?.order ?? -1) + 1,
        columnId: validated.columnId,
        projectId: column.projectId,
        creatorId: session.user.id,
        assigneeId: validated.assigneeId || null,
        dueDate: validated.dueDate ? new Date(validated.dueDate) : null,
        labels: validated.labelIds
          ? { createMany: { data: validated.labelIds.map((id) => ({ labelId: id })) } }
          : undefined,
      },
      include: {
        assignee: { select: { id: true, name: true, avatarUrl: true } },
        creator: { select: { id: true, name: true } },
        labels: { include: { label: true } },
        subtasks: true,
        _count: { select: { comments: true, subtasks: true } },
      },
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error: any) {
    if (error?.name === 'ZodError') {
      return NextResponse.json({ message: error.errors[0]?.message }, { status: 400 });
    }
    console.error('Create task error:', error);
    return NextResponse.json({ message: 'Something went wrong' }, { status: 500 });
  }
}

// Move task between columns
export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const validated = taskMoveSchema.parse(body);

    const task = await prisma.task.findFirst({
      where: {
        id: validated.taskId,
        project: { members: { some: { userId: session.user.id } } },
      },
    });

    if (!task) {
      return NextResponse.json({ message: 'Task not found' }, { status: 404 });
    }

    // Update order of tasks in target column
    await prisma.$transaction(async (tx) => {
      // Shift tasks in target column to make room
      await tx.task.updateMany({
        where: {
          columnId: validated.targetColumnId,
          order: { gte: validated.newOrder },
          id: { not: validated.taskId },
        },
        data: { order: { increment: 1 } },
      });

      // Move the task
      await tx.task.update({
        where: { id: validated.taskId },
        data: {
          columnId: validated.targetColumnId,
          order: validated.newOrder,
        },
      });

      // Reorder source column if different
      if (task.columnId !== validated.targetColumnId) {
        const sourceTasks = await tx.task.findMany({
          where: { columnId: task.columnId },
          orderBy: { order: 'asc' },
        });
        for (let i = 0; i < sourceTasks.length; i++) {
          if (sourceTasks[i].order !== i) {
            await tx.task.update({
              where: { id: sourceTasks[i].id },
              data: { order: i },
            });
          }
        }
      }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error?.name === 'ZodError') {
      return NextResponse.json({ message: error.errors[0]?.message }, { status: 400 });
    }
    console.error('Move task error:', error);
    return NextResponse.json({ message: 'Something went wrong' }, { status: 500 });
  }
}
