export function formatStudentProfile(userDoc) {
  return {
    id: String(userDoc._id),
    fullName: userDoc.fullName,
    email: userDoc.email,
    college: userDoc.college,
    course: userDoc.course,
    semester: userDoc.semester,
    avatarUrl: userDoc.avatarUrl || '',
    bio: userDoc.bio || '',
    joinedAt: userDoc.joinedAt
      ? new Date(userDoc.joinedAt).toISOString()
      : new Date(userDoc.createdAt || Date.now()).toISOString(),
  };
}

export function formatStudyGroup(groupDoc) {
  const members = (groupDoc.members || []).map((m) => {
    const userObj = m.user && typeof m.user === 'object' && m.user._id ? m.user : null;
    const memberId = userObj ? String(userObj._id) : String(m.user || m.id || '');
    return {
      id: memberId,
      name: userObj ? userObj.fullName : m.name,
      course: userObj ? userObj.course : m.course,
      semester: userObj ? userObj.semester : m.semester,
      college: userObj ? userObj.college : m.college,
      role: m.role || 'Member',
      avatarUrl: userObj ? userObj.avatarUrl || '' : m.avatarUrl || '',
    };
  });

  return {
    id: String(groupDoc._id),
    name: groupDoc.name,
    subject: groupDoc.subject,
    course: groupDoc.course,
    semester: groupDoc.semester,
    description: groupDoc.description,
    rules: groupDoc.rules || [],
    creatorId: String(groupDoc.creatorId?._id || groupDoc.creatorId),
    creatorName: groupDoc.creatorName,
    privacy: groupDoc.privacy,
    maxMembers: groupDoc.maxMembers,
    members,
    createdAt: new Date(groupDoc.createdAt || Date.now()).toISOString(),
    nextSessionLabel: groupDoc.nextSessionLabel || '',
  };
}

export function formatGroupMessage(msgDoc, currentUserId = null) {
  const upvotedBy = (msgDoc.upvotedBy || []).map((id) => String(id));
  return {
    id: String(msgDoc._id),
    groupId: String(msgDoc.groupId),
    authorId: String(msgDoc.authorId?._id || msgDoc.authorId),
    authorName: msgDoc.authorName,
    authorAvatar: msgDoc.authorAvatar || '',
    authorRole: msgDoc.authorRole || 'Member',
    content: msgDoc.content,
    tag: msgDoc.tag || 'Discussion',
    createdAt: new Date(msgDoc.createdAt || Date.now()).toISOString(),
    upvotes: upvotedBy.length,
    upvotedByCurrentUser: currentUserId ? upvotedBy.includes(String(currentUserId)) : false,
  };
}

export function formatAcademicResource(resDoc) {
  return {
    id: String(resDoc._id),
    title: resDoc.title,
    subject: resDoc.subject,
    course: resDoc.course,
    semester: resDoc.semester,
    fileType: resDoc.fileType,
    fileName: resDoc.fileName,
    fileSize: resDoc.fileSize,
    uploaderId: String(resDoc.uploaderId?._id || resDoc.uploaderId),
    uploaderName: resDoc.uploaderName,
    uploadDate: resDoc.uploadDate,
    groupId: resDoc.groupId ? String(resDoc.groupId) : undefined,
    groupName: resDoc.groupName || undefined,
    description: resDoc.description || '',
    previewContent: resDoc.previewContent || '',
    downloads: Number(resDoc.downloads || 0),
  };
}

export function formatStudySession(sesDoc) {
  return {
    id: String(sesDoc._id),
    groupId: String(sesDoc.groupId?._id || sesDoc.groupId),
    groupName: sesDoc.groupName,
    subject: sesDoc.subject,
    title: sesDoc.title,
    date: sesDoc.date,
    time: sesDoc.time,
    durationMinutes: sesDoc.durationMinutes,
    hostName: sesDoc.hostName,
    mode: sesDoc.mode,
    attendeeIds: (sesDoc.attendeeIds || []).map((id) => String(id)),
  };
}

export function formatLearningGoal(goalDoc) {
  return {
    id: String(goalDoc._id),
    title: goalDoc.title,
    subject: goalDoc.subject,
    targetHours: Number(goalDoc.targetHours),
    completedHours: Number(goalDoc.completedHours),
    completed: Boolean(goalDoc.completed),
    dueDate: goalDoc.dueDate,
  };
}

export function formatStudyActivityLog(logDoc) {
  return {
    id: String(logDoc._id),
    subject: logDoc.subject,
    groupName: logDoc.groupName,
    hours: Number(logDoc.hours),
    notes: logDoc.notes || '',
    date: logDoc.date,
  };
}
