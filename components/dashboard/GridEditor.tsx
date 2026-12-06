'use client';

import {useMemo, type ReactNode} from 'react';
import {GridLayout, useContainerWidth, type Layout} from 'react-grid-layout';
import {gridMetrics} from '@/lib/shared/visual-layout';
import {columns, type Breakpoint} from '@/lib/shared/layout';
import type {Layouts, Widget} from '@/lib/shared/schema';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

interface Props {
  layouts: Layouts;
  widgets: Widget[];
  breakpoint: Breakpoint;
  onChange: (layouts: Layouts) => void;
  renderWidget: (widget: Widget) => ReactNode;
  onBreakpoint?: (breakpoint: Breakpoint) => void;
}

export default function GridEditor({layouts, widgets, breakpoint, onChange, renderWidget}: Props) {
  const {width, containerRef, mounted} = useContainerWidth({measureBeforeMount: true});
  const layout = useMemo(() => layouts[breakpoint].map(item => ({
    ...item, minW: 1, minH: 2, maxW: columns[breakpoint], maxH: 12,
  })), [layouts, breakpoint]);

  function save(finalLayout: Layout) {
    const positions = finalLayout.map(({i, x, y, w, h}) => ({i, x, y, w, h}));
    onChange({...layouts, [breakpoint]: positions});
  }

  const mobile = breakpoint === 'sm';
  const gap = mobile ? gridMetrics.mobileGap : gridMetrics.gap;
  return <div ref={containerRef} className="grid-editor">
    {mounted && <GridLayout
      key={breakpoint}
      width={width}
      gridConfig={{cols: columns[breakpoint], rowHeight: gridMetrics.row, margin: [gap, gap], containerPadding: [0, 0]}}
      layout={layout}
      dragConfig={{enabled: true, handle: '.drag-handle', bounded: true, enableUserSelectHack:false}}
      resizeConfig={{enabled: true, handles: ['e','s','se'], enableUserSelectHack:false}}
      onDragStart={()=>containerRef.current?.classList.add('grid-active')}
      onDragStop={(...args)=>{containerRef.current?.classList.remove('grid-active');save(args[0]);}}
      onResizeStart={()=>containerRef.current?.classList.add('grid-active')}
      onResizeStop={(...args)=>{containerRef.current?.classList.remove('grid-active');save(args[0]);}}
    >
      {widgets.map(widget => <div key={widget.id}>{renderWidget(widget)}</div>)}
    </GridLayout>}
  </div>;
}
