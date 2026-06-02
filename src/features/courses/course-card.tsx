import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Course } from "@/types";

export function CourseCard({
  course,
  detailHref,
}: {
  course: Course;
  detailHref: string;
}) {
  return (
    <Card className="overflow-hidden">
      <div className={`h-24 bg-gradient-to-r ${course.coverTone}`} />
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {course.category ? <Badge variant="primary">{course.category}</Badge> : null}
          {course.level ? <Badge variant="neutral">{course.level}</Badge> : null}
        </div>
        <CardTitle>{course.title}</CardTitle>
        <p className="text-sm text-muted-foreground">{course.description}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
          {course.teacherName ? <p>O&apos;qituvchi: {course.teacherName}</p> : null}
          {course.duration ? <p>Davomiylik: {course.duration}</p> : null}
          {course.enrolledCount > 0 ? <p>Talabalar: {course.enrolledCount}</p> : null}
          <p>Yangilangan: {course.updatedAt.slice(0, 10)}</p>
        </div>
        {course.progress > 0 ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>O'zlashtirish</span>
              <span className="font-semibold">{course.progress}%</span>
            </div>
            <Progress value={course.progress} />
          </div>
        ) : null}
        <Button asChild className="w-full">
          <Link href={detailHref}>
            Batafsil <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
