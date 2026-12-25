# Plants one defect: the old text must be there exactly once.
def sub(path,old,new,count=1):
    t=open(path,encoding='utf8').read()
    assert t.count(old)==count,(path,old[:50],t.count(old))
    open(path,'w',encoding='utf8').write(t.replace(old,new))
